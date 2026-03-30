from fastapi import FastAPI, HTTPException, Response, UploadFile, File, Form, BackgroundTasks, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
import edge_tts
import os
import shutil
import uuid
import time
import requests
from bs4 import BeautifulSoup
import fitz  # PyMuPDF

# ייבוא MoviePy לטיפול בוידאו
try:
    from moviepy.editor import VideoFileClip
except ImportError:
    try:
        from moviepy import VideoFileClip
    except:
        print("Warning: MoviePy not found. Video cutting will not work.")

app = FastAPI()

# הגדרות CORS - מאפשר לאתר (Angular) לתקשר עם השרת
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"]
)

TEMP_DIR = "temp_files"
os.makedirs(TEMP_DIR, exist_ok=True)

class TextRequest(BaseModel):
    text: str
    voice: str = "he-IL-AvriNeural"

def cleanup(file_path: str):
    """מוחק קבצים זמניים מהשרת כדי שלא יתמלא בזבל"""
    if os.path.exists(file_path):
        try: os.remove(file_path)
        except: pass

@app.get("/")
async def root():
    return {"status": "online"}

# --- 1. טקסט לדיבור (TTS) ---
@app.post("/convert-tts")
async def convert_tts(request: TextRequest):
    try:
        unique_id = uuid.uuid4()
        temp_file = os.path.join(TEMP_DIR, f"tts_{unique_id}.mp3")
        selected_voice = request.voice if request.voice else "he-IL-AvriNeural"
        
        communicate = edge_tts.Communicate(text=request.text, voice=selected_voice)
        await communicate.save(temp_file)
        
        with open(temp_file, "rb") as f:
            audio_data = f.read()
            
        os.remove(temp_file)
        return Response(content=audio_data, media_type="audio/mpeg")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- 2. חיתוך וידאו ---
@app.post("/trim-video")
async def trim_video(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    start_seconds: float = Form(...),
    end_seconds: float = Form(...)
):
    unique_id = uuid.uuid4()
    input_path = os.path.join(TEMP_DIR, f"in_{unique_id}.mp4")
    output_path = os.path.join(TEMP_DIR, f"out_{unique_id}.mp4")

    try:
        with open(input_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        with VideoFileClip(input_path) as video:
            duration = video.duration
            start_t = start_seconds
            end_t = max(0, duration - end_seconds)

            if start_t >= end_t:
                raise HTTPException(status_code=400, detail="Start time must be before end time")

            try:
                new_video = video.subclipped(start_t, end_t)
            except AttributeError:
                new_video = video.subclip(start_t, end_t)
            
            new_video.write_videofile(output_path, codec="libx264", audio_codec="aac")

        background_tasks.add_task(cleanup, input_path)
        background_tasks.add_task(cleanup, output_path)

        return FileResponse(
            output_path, 
            media_type="video/mp4", 
            filename="trimmed_video.mp4"
        )
    except Exception as e:
        cleanup(input_path)
        raise HTTPException(status_code=500, detail=str(e))

# --- 3. השחרת טקסט ב-PDF ---
@app.post("/redact-pdf")
async def redact_pdf(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...), 
    words_to_remove: str = Form(...) 
):
    unique_id = uuid.uuid4()
    temp_in = os.path.join(TEMP_DIR, f"in_{unique_id}.pdf")
    temp_out = os.path.join(TEMP_DIR, f"redacted_{unique_id}.pdf")
    
    try:
        with open(temp_in, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        doc = fitz.open(temp_in)
        search_terms = [t.strip() for t in words_to_remove.split(',') if t.strip()]
        
        for page in doc:
            for term in search_terms:
                for variant in [term, term[::-1]]: # תמיכה בעברית הפוכה
                    areas = page.search_for(variant)
                    for area in areas:
                        page.add_redact_annot(area, fill=(0, 0, 0))
            page.apply_redactions()
            
        doc.save(temp_out)
        doc.close()
        
        background_tasks.add_task(cleanup, temp_in)
        background_tasks.add_task(cleanup, temp_out)
        
        return FileResponse(temp_out, media_type="application/pdf", filename="redacted.pdf")
        
    except Exception as e:
        cleanup(temp_in)
        raise HTTPException(status_code=500, detail=str(e))

# --- 4. הורדת אתר / סקרייפר (מותאם ל-Angular) ---
@app.post("/download-page")
@app.post("/scrape")
async def download_webpage(request: Request):
    try:
        # ניסיון לקרוא מה-Body כ-JSON (עבור Angular) או כ-Form
        try:
            data = await request.json()
            url = data.get("url")
        except:
            form_data = await request.form()
            url = form_data.get("url")

        if not url:
            raise HTTPException(status_code=400, detail="Missing URL")

        # הוספת https אם חסר
        if not url.startswith(('http://', 'https://')):
            url = 'https://' + url

        headers = {"User-Agent": "Mozilla/5.0"}
        res = requests.get(url, headers=headers, timeout=10)
        res.raise_for_status()
        
        soup = BeautifulSoup(res.text, 'html.parser')
        
        # ניקוי אלמנטים לא רלוונטיים
        for s in soup(["script", "style", "nav", "footer", "aside"]): 
            s.decompose()
            
        content = soup.get_text(separator='\n', strip=True)
        
        return Response(
            content=content, 
            media_type="text/plain; charset=utf-8",
            headers={"Content-Disposition": 'attachment; filename="webpage_content.txt"'}
        )
    except Exception as e:
        print(f"Scrape Error: {str(e)}")
        raise HTTPException(status_code=400, detail=f"Failed to fetch site: {str(e)}")
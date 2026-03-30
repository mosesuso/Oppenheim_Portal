import os
import tkinter as tk
from tkinter import filedialog
from faster_whisper import WhisperModel
from tqdm import tqdm

def main():
    # --- 1. Graphical File Selection ---
    # Opens a standard Windows/Mac/Linux folder window to pick your file
    root = tk.Tk()
    root.withdraw()
    root.attributes("-topmost", True)

    print("Please select a media file (Video or Audio)...")
    input_path = filedialog.askopenfilename(
        title="Select File for Transcription",
        filetypes=[("Media files", "*.mp4 *.mp3 *.wav *.m4a *.mkv"), ("All files", "*.*")]
    )

    if not input_path:
        print("No file selected. Exiting...")
        return

    # --- 2. Language Selection ---
    print("\n--- Settings ---")
    lang_choice = input("Select language - Hebrew (he) or English (en) [Default: he]: ").strip().lower()
    if lang_choice not in ["he", "en"]:
        lang_choice = "he"

    # --- 3. Loading the Faster-Whisper Model ---
    # Using 'small' for a balance of speed and accuracy. 
    # 'int8' optimization is best for CPU performance.
    model_size = "small" 
    print(f"\nLoading {model_size} model (Faster-Whisper)...")
    model = WhisperModel(model_size, device="cpu", compute_type="int8")

    # --- 4. Transcription with Progress Bar ---
    print(f"Starting transcription for: {os.path.basename(input_path)}")
    
    # vad_filter removes silent parts to improve speed and accuracy
    segments, info = model.transcribe(input_path, language=lang_choice, vad_filter=True)
    
    print(f"Detected language: {info.language} (Confidence: {info.language_probability:.2f})")
    print(f"File duration: {info.duration:.2f} seconds")

    full_text = []
    
    # Time-based progress bar using tqdm
    with tqdm(total=info.duration, unit="sec", desc="Progress", bar_format="{l_bar}{bar}| {n:.2f}/{total_s:.2f}s") as pbar:
        for segment in segments:
            full_text.append(segment.text)
            # Update progress bar based on the timestamp of the current segment
            pbar.update(segment.end - pbar.n)

    # --- 5. Saving the Output ---
    final_text = " ".join(full_text)
    base, _ = os.path.splitext(input_path)
    output_path = f"{base}_TRANSCRIPT.txt"

    with open(output_path, "w", encoding="utf-8") as f:
        f.write(final_text)

    print(f"\n✅ Transcription completed successfully!")
    print(f"File saved at: {output_path}")

if __name__ == "__main__":
    main()
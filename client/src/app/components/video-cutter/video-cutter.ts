import { Component, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-video-cutter',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './video-cutter.html'
})
export class VideoCutterComponent {
  // זה השורה שפותרת את השגיאה - היא מחברת בין ה-HTML ל-TS
  @ViewChild('videoPlayer') videoPlayer!: ElementRef<HTMLVideoElement>;

  selectedFile: File | null = null;
  videoUrl: string | null = null;
  startSeconds: number = 0;
  endSeconds: number = 0;
  isLoading: boolean = false;
  message: string = '';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.message = `נבחר קובץ: ${file.name}`;
      
      if (this.videoUrl) {
        URL.revokeObjectURL(this.videoUrl);
      }
      this.videoUrl = URL.createObjectURL(file);
    }
  }

  // פונקציה מעודכנת שמושכת את הזמן ישירות מה-ViewChild
  setCurrentStart() {
    if (this.videoPlayer) {
      const currentTime = this.videoPlayer.nativeElement.currentTime;
      this.startSeconds = parseFloat(currentTime.toFixed(1));
    }
  }

  // פונקציה מעודכנת שמושכת את הזמן והאורך מה-ViewChild
  setCurrentEnd() {
    if (this.videoPlayer) {
      const player = this.videoPlayer.nativeElement;
      const secondsFromEnd = player.duration - player.currentTime;
      this.endSeconds = parseFloat(secondsFromEnd.toFixed(1));
    }
  }

  onTrim() {
    if (!this.selectedFile) return;

    this.isLoading = true;
    this.message = '⏳ מעבד וחותך וידאו... אנא המתן';
    this.cdr.detectChanges();

    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('start_seconds', this.startSeconds.toString());
    formData.append('end_seconds', this.endSeconds.toString());

    this.http.post('http://127.0.0.1:8000/trim-video', formData, {
      responseType: 'blob',
      observe: 'response'
    })
    .pipe(finalize(() => {
      this.isLoading = false;
      this.cdr.detectChanges();
    }))
    .subscribe({
      next: (response) => {
        const blob = response.body as Blob;
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'trimmed_video.mp4';
        a.click();
        window.URL.revokeObjectURL(url);
        this.message = '✅ הוידאו נחתך והורד בהצלחה!';
      },
      error: (err) => {
        console.error(err);
        this.message = '❌ תקלה בחיתוך הוידאו. וודא שהשרת פועל.';
      }
    });
  }
}
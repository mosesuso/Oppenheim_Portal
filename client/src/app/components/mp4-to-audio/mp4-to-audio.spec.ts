import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-mp4-to-audio',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mp4-to-audio.html',
  styleUrl: './mp4-to-audio.css'
})
export class Mp4ToAudioComponent {
  selectedFile: File | null = null;
  isUploading = false;
  successMessage = '';

  constructor(private http: HttpClient) {}

  // פונקציה שתופסת את בחירת הקובץ מהמחשב
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.successMessage = '';
    }
  }

  // פונקציה ששולחת את הקובץ לשרת הפייתון
  uploadVideo() {
    if (!this.selectedFile) return;

    this.isUploading = true;
    this.successMessage = '';

    // יצירת אובייקט FormData כדי לשלוח קובץ ב-HTTP
    const formData = new FormData();
    formData.append('file', this.selectedFile);

    this.http.post('http://localhost:8000/convert-video', formData)
      .subscribe({
        next: (res: any) => {
          this.isUploading = false;
          this.successMessage = "הצלחה! הקובץ הומר ונשמר בתיקיית השרת.";
          this.selectedFile = null; // איפוס הבחירה
        },
        error: (err) => {
          this.isUploading = false;
          alert("שגיאה בהמרת הקובץ. וודא ששרת הפייתון רץ וש-FFmpeg מותקן.");
          console.error(err);
        }
      });
  }
}
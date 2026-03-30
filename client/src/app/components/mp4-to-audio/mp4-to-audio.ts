import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-mp4-to-audio',
  standalone: true,
  imports: [CommonModule, HttpClientModule],
  templateUrl: './mp4-to-audio.html'
})
export class Mp4ToAudioComponent {
  selectedFile: File | null = null;
  isLoading: boolean = false;
  message: string = '';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
    this.message = this.selectedFile ? `נבחר קובץ: ${this.selectedFile.name}` : '';
  }

  onUpload() {
    if (!this.selectedFile) return;

    this.isLoading = true;
    this.message = '⏳ מעבד וידאו... (זה עשוי לקחת זמן לקבצים גדולים)';
    this.cdr.detectChanges();

    const formData = new FormData();
    formData.append('file', this.selectedFile);

    // קריאה לנתיב המדויק בשרת
    this.http.post('http://127.0.0.1:8000/convert-video', formData, { 
      responseType: 'blob',
      observe: 'response' 
    })
    .pipe(finalize(() => { 
      this.isLoading = false; 
      this.cdr.detectChanges(); 
    }))
    .subscribe({
      next: (response) => {
        const url = window.URL.createObjectURL(response.body as Blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'converted_audio.mp3';
        a.click();
        this.message = '✅ ההמרה הסתיימה! הקובץ יורד.';
      },
      error: (err) => {
        console.error('Error details:', err);
        this.message = '❌ תקלה בהמרה. וודא שספריית moviepy מותקנת בשרת.';
      }
    });
  }
}
import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-transcriber',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './transcriber.html'
})
export class TranscriberComponent {
  selectedFile: File | null = null;
  selectedLanguage: string = 'he';
  isLoading: boolean = false;
  message: string = '';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.message = ''; 
    }
  }

  onTranscribe() {
    if (!this.selectedFile) return;

    this.isLoading = true;
    this.message = '⏳ המערכת מתמללת... זה עשוי לקחת מספר דקות.';
    this.cdr.detectChanges();

    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('language', this.selectedLanguage);

    // שימוש בכתובת המלאה של השרת
    this.http.post('http://localhost:8000/transcribe', formData, { responseType: 'blob' })
      .subscribe({
        next: (blob: Blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `Transcript_${this.selectedFile?.name}.txt`;
          link.click();
          window.URL.revokeObjectURL(url);
          this.isLoading = false;
          this.message = `✅ התמלול הושלם!`;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error(err);
          this.isLoading = false;
          this.message = '❌ שגיאה בתמלול. ודא שהשרת (Python) פועל.';
          this.cdr.detectChanges();
        }
      });
  }
}
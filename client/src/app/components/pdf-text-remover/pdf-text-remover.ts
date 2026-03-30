import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-pdf-text-remover',
  standalone: true,
  imports: [CommonModule, HttpClientModule, FormsModule],
  templateUrl: './pdf-text-remover.html',
  styleUrl: './pdf-text-remover.css',
})
export class PdfTextRemoverComponent {
  selectedFile: File | null = null;
  wordsToRemove: string = '';
  isLoading: boolean = false;
  message: string = '';

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  // פתרון השגיאה: הוספת הפונקציה שחסרה ב-HTML
  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      this.message = `נבחר הקובץ: ${file.name}`;
    }
  }

  processRedaction() {
    if (!this.selectedFile || !this.wordsToRemove) {
      this.message = 'נא לבחור קובץ ולהזין מילים להשחרה';
      return;
    }

    this.isLoading = true;
    this.message = 'מעבד קובץ...';
    this.cdr.detectChanges();

    const formData = new FormData();
    formData.append('file', this.selectedFile);
    formData.append('words_to_remove', this.wordsToRemove);

    this.http.post('http://127.0.0.1:8000/redact-pdf', formData, { responseType: 'blob' })
      .pipe(
        finalize(() => {
          this.isLoading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe({
        next: (response: Blob) => {
          this.message = '✅ ההשחרה בוצעה בהצלחה!';
          this.downloadFile(response);
        },
        error: (err) => {
          this.message = '❌ תקלה בשרת בעת ניסיון ההשחרה';
          console.error(err);
        }
      });
  }

  private downloadFile(data: Blob) {
    const url = window.URL.createObjectURL(data);
    const link = document.createElement('a');
    link.href = url;
    link.download = `redacted_${this.selectedFile?.name || 'document.pdf'}`;
    link.click();
    window.URL.revokeObjectURL(url);
  }
}
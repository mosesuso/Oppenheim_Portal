import { Component, ChangeDetectorRef } from '@angular/core'; // הוספנו ChangeDetectorRef
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-download-webpage',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './download-webpage.html'
})
export class DownloadWebpageComponent {
  siteUrl: string = '';
  isDownloading: boolean = false;
  message: string = '';

  // הזרקנו את ה-cdr (Change Detector)
  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  onDownload() {
    if (!this.siteUrl) {
      this.message = '❌ אנא הכנס כתובת אתר תקינה';
      return;
    }

    console.log('Starting download for:', this.siteUrl); // לוג לבדיקה ב-F12
    this.isDownloading = true;
    this.message = '⏳ מתחיל בהורדה, אנא המתן...';
    this.cdr.detectChanges(); // עדכון מיידי של הממשק למצב טעינה

    this.http.post('http://127.0.0.1:8000/download-page', 
      { url: this.siteUrl }, 
      { responseType: 'blob' }
    ).pipe(
      finalize(() => {
        this.isDownloading = false;
        this.cdr.detectChanges(); // הכרחי: עדכון שהטעינה הסתיימה
        console.log('Download process finished (finalize)');
      })
    ).subscribe({
      next: (response) => {
        console.log('Response received successfully');
        
        // יצירת הקובץ והורדתו
        const blob = new Blob([response], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'webpage_content.txt';
        a.click();
        window.URL.revokeObjectURL(url); // ניקוי הזיכרון מה-URL הזמני
        
        this.message = '✅ ההורדה הושלמה בהצלחה!';
        this.cdr.detectChanges(); // הכרחי: הצגת הודעת ההצלחה

        setTimeout(() => {
          if (this.message.includes('✅')) {
            this.message = '';
            this.cdr.detectChanges(); // העלמת ההודעה אחרי 5 שניות
          }
        }, 5000);
      },
      error: (err) => {
        console.error('Download error:', err);
        this.message = '❌ שגיאה בהורדת הדף. וודא שהשרת פועל.';
        this.isDownloading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
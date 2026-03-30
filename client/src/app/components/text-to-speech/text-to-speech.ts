import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-text-to-speech',
  standalone: true,
  imports: [CommonModule, FormsModule, HttpClientModule],
  templateUrl: './text-to-speech.html',
  styleUrls: ['./text-to-speech.css']
})
export class TextToSpeechComponent {
  textToConvert: string = '';
  selectedVoice: string = 'he-IL-AvriNeural'; // ברירת מחדל: אברי (גבר)
  isLoading: boolean = false;
  successMessage: string | null = null;
  errorMessage: string | null = null;

  // רשימת הקולות הזמינים בעברית
  voices = [
    { id: 'he-IL-AvriNeural', name: 'אברי (גבר)' },
    { id: 'he-IL-HilaNeural', name: 'הילה (אישה)' }
  ];

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  generateAndDownload() {
    if (!this.textToConvert.trim()) return;

    this.isLoading = true;
    this.errorMessage = null;
    this.successMessage = null;
    this.cdr.detectChanges();

    this.http.post('http://127.0.0.1:8000/convert-tts', 
      { 
        text: this.textToConvert,
        voice: this.selectedVoice 
      }, 
      { responseType: 'blob' }
    ).subscribe({
      next: (blob: Blob) => {
        // יצירת קישור להורדה אוטומטית
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `speech_${new Date().getTime()}.mp3`;
        link.click();
        
        // ניקוי
        window.URL.revokeObjectURL(url);
        this.isLoading = false;
        this.successMessage = "הקובץ נוצר והורדה החלה!";
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error:', err);
        this.errorMessage = "שגיאה בייצור השמע. וודא שהשרת פועל.";
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
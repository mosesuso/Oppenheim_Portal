import { Routes } from '@angular/router';

import { VideoCutterComponent } from './components/video-cutter/video-cutter';
import { TextToSpeechComponent } from './components/text-to-speech/text-to-speech'; 
import { PdfTextRemoverComponent } from './components/pdf-text-remover/pdf-text-remover';
import { DownloadWebpageComponent } from './components/download-webpage/download-webpage';
import { Mp4ToAudioComponent } from './components/mp4-to-audio/mp4-to-audio';
import { TranscriberComponent } from './components/transcriber/transcriber';

export const routes: Routes = [
  { path: '', redirectTo: '/video-cutter', pathMatch: 'full' },
  { path: 'video-cutter', component: VideoCutterComponent },
  { path: 'tts', component: TextToSpeechComponent },
  { path: 'pdf-redactor', component: PdfTextRemoverComponent },
  { path: 'scraper', component: DownloadWebpageComponent },
  { path: 'video-to-audio', component: Mp4ToAudioComponent },
  { path: 'transcribe', component: TranscriberComponent },
];
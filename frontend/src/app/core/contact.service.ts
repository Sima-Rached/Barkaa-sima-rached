import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);

  sendMessage(message: ContactMessage) {
    return this.http.post<{ message: string }>('/api/contact', message);
  }
}

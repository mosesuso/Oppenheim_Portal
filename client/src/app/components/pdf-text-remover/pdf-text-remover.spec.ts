import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PdfTextRemover } from './pdf-text-remover';

describe('PdfTextRemover', () => {
  let component: PdfTextRemover;
  let fixture: ComponentFixture<PdfTextRemover>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PdfTextRemover]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PdfTextRemover);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

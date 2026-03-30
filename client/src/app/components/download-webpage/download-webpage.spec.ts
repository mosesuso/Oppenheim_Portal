import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DownloadWebpage } from './download-webpage';

describe('DownloadWebpage', () => {
  let component: DownloadWebpage;
  let fixture: ComponentFixture<DownloadWebpage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DownloadWebpage]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DownloadWebpage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

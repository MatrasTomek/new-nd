import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProjectsPageComponent } from './projects-page.component';

describe('ProjectsPageComponent', () => {
  let component: ProjectsPageComponent;
  let fixture: ComponentFixture<ProjectsPageComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ProjectsPageComponent]
    });
    fixture = TestBed.createComponent(ProjectsPageComponent);
    component = fixture.componentInstance;
    document.body.appendChild(fixture.nativeElement);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.nativeElement.remove();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should wrap each project screenshot in a device frame', () => {
    const frames = fixture.nativeElement.querySelectorAll('.project-items__item .device-frame');
    expect(frames.length).toBe(component.projects.length);
  });

  it('should only show a live link for projects with a confirmed liveUrl', () => {
    const liveLinks = fixture.nativeElement.querySelectorAll('.project-items__item .live-link');
    const expectedCount = component.projects.filter((p) => !!p.liveUrl).length;
    expect(liveLinks.length).toBe(expectedCount);
    expect(expectedCount).toBeGreaterThan(0);
  });

  it('should not render a gradient text-fill page title', () => {
    const h1: HTMLElement = fixture.nativeElement.querySelector('.project-page-wrapper__title h1');
    expect(getComputedStyle(h1).webkitBackgroundClip).not.toBe('text');
  });

  it('should not use Fira as the subtitle font', () => {
    const h3: HTMLElement = fixture.nativeElement.querySelector('.project-page-wrapper__sub-title h3');
    expect(getComputedStyle(h3).fontFamily.toLowerCase()).not.toContain('fira');
  });

  it('should load lightweight thumbnails, not full-size screenshots, in the project cards', () => {
    const cards: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.project-items__item'));
    cards.forEach((card, i) => {
      const project = component.projects[i];
      const mobile: HTMLImageElement = card.querySelector('img.item-pic__mobile')!;
      const desktop: HTMLImageElement = card.querySelector('img.item-pic__desktop')!;
      expect(mobile.getAttribute('src')).toContain((project.mobile ?? project.cover).src);
      expect(desktop.getAttribute('src')).toContain(project.cover.src);
      expect(desktop.getAttribute('src')).toContain('-480.webp');
    });
  });

  it('should reserve space for card images with width and height so the page does not jump while they load', () => {
    const imgs: HTMLImageElement[] = Array.from(fixture.nativeElement.querySelectorAll('.project-items__item img'));
    expect(imgs.length).toBe(component.projects.length * 2);
    imgs.forEach((img) => {
      expect(Number(img.getAttribute('width'))).toBeGreaterThan(0);
      expect(Number(img.getAttribute('height'))).toBeGreaterThan(0);
    });
  });

  it('should show the full-size screenshots in the overview after a card is clicked', () => {
    const project = component.projects[0];
    component.selectItem(project);
    fixture.detectChanges();
    const desktop: HTMLImageElement = fixture.nativeElement.querySelector('.item-overview img.item-pic__desktop');
    expect(desktop.getAttribute('src')).toContain(project.cover.src);
  });

  it('should position the item description against the device frame, not the whole item, so it cannot cover the live link below it', () => {
    const frame: HTMLElement = fixture.nativeElement.querySelector('.device-frame');
    expect(getComputedStyle(frame).position).toBe('relative');
  });
});

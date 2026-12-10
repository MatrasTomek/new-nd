import { Component } from '@angular/core';
import { ProjectItem } from 'src/app/models/project-item.model';
import { visibleProjects } from 'src/assets/content/projects/project-content';

@Component({
	selector: 'app-projects-page',
	templateUrl: './projects-page.component.html',
	styleUrls: ['./projects-page.component.scss'],
	standalone: false,
})
export class ProjectsPageComponent {
	readonly featured: ProjectItem[] = visibleProjects.filter((p) => p.featured);
	readonly clients: ProjectItem[] = visibleProjects.filter((p) => p.group === 'client' && !p.featured);
	readonly products: ProjectItem[] = visibleProjects.filter((p) => p.group === 'product' && !p.featured);
}

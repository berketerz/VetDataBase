import { Routes } from '@angular/router';
import { GenelBakisComponent } from './pages/genel-bakis/genel-bakis.component';
import { HayvanlarComponent } from './pages/hayvanlar/hayvanlar.component';
import { SahiplerComponent } from './pages/sahipler/sahipler.component';
import { MuayenelerComponent } from './pages/muayeneler/muayeneler.component';
import { AsiUygulamalariComponent } from './pages/asi-uygulamalari/asi-uygulamalari.component';
import { RecetelerComponent } from './pages/receteler/receteler.component';
import { IlaclarComponent } from './pages/ilaclar/ilaclar.component';

export const routes: Routes = [
  { path: '', redirectTo: 'genel-bakis', pathMatch: 'full' },
  { path: 'genel-bakis', component: GenelBakisComponent },
  { path: 'hayvanlar', component: HayvanlarComponent },
  { path: 'sahipler', component: SahiplerComponent },
  { path: 'muayeneler', component: MuayenelerComponent },
  { path: 'asi-uygulamalari', component: AsiUygulamalariComponent },
  { path: 'receteler', component: RecetelerComponent },
  { path: 'ilaclar', component: IlaclarComponent },
  { path: '**', redirectTo: 'genel-bakis' }
];

import { Component, input, inject, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Vehicle, getCategoryLabel } from '../../../core/models/vehicle.model';
import { FavoriteService } from '../../../core/services/favorite.service';
import { ComparisonService } from '../../../core/services/comparison.service';
import { extractYouTubeId } from '../../../core/utils/youtube.util';

@Component({
  selector: 'app-vehicle-card',
  standalone: true,
  imports: [RouterLink, CurrencyPipe, DecimalPipe],
  template: `
    <div [routerLink]="['/vehiculo', vehicle().id]" 
         [class]="'group relative flex flex-col overflow-hidden rounded-2xl border shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl cursor-pointer ' + cardClass()">
      
      <!-- Card Image Header -->
      <div class="relative aspect-video w-full overflow-hidden bg-slate-100">
        <!-- Status Badge -->
        <span class="absolute top-3 left-3 z-10 inline-flex items-center rounded-md px-2.5 py-1 text-xs font-bold uppercase tracking-wider shadow-sm"
              [class]="statusBadgeClass()">
          {{ statusText() }}
        </span>

        <!-- Condition Badge -->
        <span class="absolute top-3 right-3 z-10 inline-flex items-center rounded-md bg-white/95 px-2.5 py-1 text-xs font-bold capitalize text-slate-800 backdrop-blur-sm shadow-sm border border-slate-200/70">
          {{ vehicle().condicion }}
        </span>

        <!-- Image with Hover Zoom -->
        <img [src]="vehicle().imagenPrincipal" 
             [alt]="vehicle().nombre" 
             (error)="onImageError($event)"
             class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
             loading="lazy"/>
        <div class="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent"></div>
        @if (vehicle().categoria === 'autos_electricos' || vehicle().categoria === 'motos_electricos') {
          <span class="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 text-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow border border-emerald-500">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 fill-current" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd"/></svg>
            Eco Eléctrico
          </span>
        }
        @if (hasVideo()) {
          <span class="absolute bottom-3 right-3 z-10 inline-flex items-center gap-1 rounded-lg bg-red-600/95 text-white px-2.5 py-1 text-xs font-bold uppercase tracking-wider shadow-md border border-red-400/50">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z"/>
            </svg>
            Video
          </span>
        }
      </div>

      <!-- Card Body Content -->
      <div class="flex flex-1 flex-col p-5">
        
        <!-- Category & Year -->
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-bold uppercase tracking-wider text-blue-600 truncate">
            {{ getCategoryLabel(vehicle().categoria) }}
          </span>
          <span class="text-xs font-semibold text-slate-500 shrink-0">
            Año {{ vehicle().anio }}
          </span>
        </div>

        <h3 class="mt-2 font-heading text-xl sm:text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-2">
          <a [routerLink]="['/vehiculo', vehicle().id]">
            {{ vehicle().nombre }}
          </a>
        </h3>

        <!-- Core specifications grid -->
        <div class="mt-4 grid grid-cols-3 gap-2 border-y border-slate-100 py-3 text-center text-sm sm:text-xs text-slate-600">
          <div class="flex flex-col items-center">
            <span class="font-bold text-slate-900">{{ vehicle().kilometraje | number:'1.0-0' }}</span>
            <span class="text-[11px] sm:text-[10px] text-slate-500 uppercase tracking-tight">Km</span>
          </div>
          <div class="flex flex-col items-center border-x border-slate-100 px-1">
            <span class="font-bold text-slate-900 truncate max-w-full">{{ vehicle().transmision }}</span>
            <span class="text-[11px] sm:text-[10px] text-slate-500 uppercase tracking-tight">Caja</span>
          </div>
          <div class="flex flex-col items-center px-1">
            <span class="font-bold text-slate-900 truncate max-w-full">{{ vehicle().tipoCombustible }}</span>
            <span class="text-[11px] sm:text-[10px] text-slate-500 uppercase tracking-tight">Motor</span>
          </div>
        </div>

        <!-- Price & CTA actions -->
        <div class="mt-5 flex items-center justify-between gap-2 pt-1">
          <div>
            <p class="text-[11px] sm:text-[10px] uppercase tracking-wide text-slate-500 font-bold">Precio Contado</p>
            <div class="flex items-baseline gap-1.5">
              <p class="font-heading text-2xl sm:text-xl font-extrabold text-slate-900">
                {{ displayedPrice() | currency:'USD':'$':'1.0-0' }}
              </p>
              <span class="text-xs font-bold text-slate-500">USD</span>
            </div>
          </div>
          
          <div class="flex items-center gap-1.5">
            <!-- Favorite button -->
            <button (click)="toggleFavorite($event)"
                    class="flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-xl border transition-colors focus:outline-none cursor-pointer"
                    [class]="isFavorite() ? 'border-red-200 bg-red-50 text-red-500 hover:bg-red-100' : 'border-slate-200 bg-white text-slate-500 hover:text-red-500 hover:bg-slate-50'"
                    title="Añadir a Favoritos" aria-label="Favorito">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" [attr.fill]="isFavorite() ? 'currentColor' : 'none'" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>

            <!-- Comparison button -->
            <button (click)="toggleComparison($event)"
                    class="flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-xl border transition-colors focus:outline-none cursor-pointer"
                    [class]="isCompared() ? 'border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100' : 'border-slate-200 bg-white text-slate-500 hover:text-blue-600 hover:bg-slate-50'"
                    title="Comparar ficha técnica" aria-label="Comparar">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 002 2h2a2 2 0 002-2z" />
              </svg>
            </button>

            <!-- Detail button -->
            <button
               class="flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm hover:bg-blue-500 transition-colors focus:outline-none cursor-pointer"
               title="Ver Detalles" aria-label="Ver detalles">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
            </button>
          </div>
        </div>

      </div>
    </div>
  `
})
export class VehicleCardComponent {
  public readonly vehicle = input.required<Vehicle>();
  public readonly displayCurrency = input<'USD'>('USD');
  protected readonly getCategoryLabel = getCategoryLabel;

  protected readonly hasVideo = computed(() => !!extractYouTubeId(this.vehicle().videoUrl));

  protected readonly cardClass = computed(() => {
    const isEV = this.vehicle().categoria === 'autos_electricos' || this.vehicle().categoria === 'motos_electricos';
    if (isEV) {
      return 'bg-emerald-50/40 border-emerald-200/80 hover:shadow-emerald-100/60';
    }
    return 'bg-white border-slate-200 hover:shadow-slate-200/70';
  });
  
  private readonly favoriteService = inject(FavoriteService);
  private readonly comparisonService = inject(ComparisonService);

  protected readonly isFavorite = computed(() => this.favoriteService.isFavorite(this.vehicle().id));
  protected readonly isCompared = computed(() => this.comparisonService.isCompared(this.vehicle().id));

  protected readonly displayedPrice = computed(() => {
    const v = this.vehicle();
    const source = v.moneda || 'USD';
    const price = v.precio;
    if (source === 'BOB') {
      return Math.round(price / 6.96);
    }
    return price;
  });

  protected readonly statusText = computed(() => {
    const estado = this.vehicle().estado;
    if (estado === 'disponible') return 'Disponible';
    if (estado === 'reservado') return 'Reservado';
    return 'Vendido';
  });

  protected readonly statusBadgeClass = computed(() => {
    const estado = this.vehicle().estado;
    if (estado === 'disponible') return 'bg-emerald-500 text-white';
    if (estado === 'reservado') return 'bg-amber-500 text-white';
    return 'bg-rose-500 text-white';
  });

  protected toggleFavorite(event?: Event): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    this.favoriteService.toggleFavorite(this.vehicle().id);
  }

  protected toggleComparison(event?: Event): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    this.comparisonService.toggleComparison(this.vehicle());
  }

  protected onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img && !img.dataset['fallback']) {
      img.dataset['fallback'] = 'true';
      img.src = '/vehicles/auto-01.jpg';
    }
  }
}

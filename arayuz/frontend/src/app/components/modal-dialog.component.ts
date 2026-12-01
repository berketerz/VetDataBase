import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  SimpleChanges,
  ViewChild
} from '@angular/core';

let nextDialogId = 1;

@Component({
  selector: 'app-modal-dialog',
  standalone: true,
  template: `
    <dialog
      #dialogEl
      class="vet-dialog"
      [class.wide]="wide"
      [attr.closedby]="'any'"
      [attr.aria-labelledby]="titleId"
      (close)="onNativeClose()"
    >
      <div class="dialog-header">
        <h1 class="dialog-title" [id]="titleId">{{ title }}</h1>
        <button
          type="button"
          class="dialog-close-btn"
          aria-label="Kapat"
          (click)="close()"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div class="dialog-body">
        <ng-content></ng-content>
      </div>
    </dialog>
  `
})
export class ModalDialogComponent implements OnChanges, OnDestroy {
  @Input() open = false;
  @Input() title = '';
  @Input() wide = false;
  @Output() closed = new EventEmitter<void>();

  @ViewChild('dialogEl', { static: true }) dialogRef!: ElementRef<HTMLDialogElement>;

  readonly titleId = `vet-dialog-title-${nextDialogId++}`;
  private pressedOutside = false;
  private cleanupFallback?: () => void;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['open']) {
      const dialog = this.dialogRef.nativeElement;
      if (this.open && !dialog.open) {
        dialog.showModal();
        this.attachClosedByFallback(dialog);
      } else if (!this.open && dialog.open) {
        dialog.close();
      }
    }
  }

  close(): void {
    const dialog = this.dialogRef.nativeElement;
    if (dialog.open) {
      dialog.close();
    }
  }

  onNativeClose(): void {
    const dialog = this.dialogRef.nativeElement;
    dialog.returnValue = '';
    if (this.open) {
      this.closed.emit();
    }
  }

  private attachClosedByFallback(dialog: HTMLDialogElement): void {
    if ('closedBy' in HTMLDialogElement.prototype || this.cleanupFallback) {
      return;
    }
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      this.pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (this.pressedOutside && isOutside(e)) {
        dialog.close();
      }
      this.pressedOutside = false;
    };
    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    this.cleanupFallback = () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }

  ngOnDestroy(): void {
    this.cleanupFallback?.();
  }
}

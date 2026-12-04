import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DeleteExpense } from './delete-expense';

describe('DeleteExpense', () => {
  let component: DeleteExpense;
  let fixture: ComponentFixture<DeleteExpense>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteExpense],
    }).compileComponents();

    fixture = TestBed.createComponent(DeleteExpense);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

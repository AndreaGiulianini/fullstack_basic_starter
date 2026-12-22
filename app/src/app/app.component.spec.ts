import { TestBed } from "@angular/core/testing";
import { provideRouter } from "@angular/router";
import { AppComponent } from "./app.component";

describe("AppComponent", () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it("creates the app", () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it("renders the router outlet inside main", async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await fixture.whenStable();
    expect(
      fixture.nativeElement.querySelector("main router-outlet"),
    ).not.toBeNull();
  });
});

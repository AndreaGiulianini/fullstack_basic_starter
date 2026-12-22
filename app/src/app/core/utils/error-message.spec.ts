import { HttpErrorResponse } from "@angular/common/http";
import { extractErrorMessage } from "./error-message";

describe("extractErrorMessage", () => {
  const failure = (error: unknown) =>
    new HttpErrorResponse({ status: 400, error });

  it("lists the validation errors", () => {
    const details = [
      { field: "email", message: "Invalid email format" },
      { field: "password", message: "Password is required" },
    ];

    expect(
      extractErrorMessage(
        failure({ error: { message: "Validation failed", details } }),
        "Oops",
      ),
    ).toBe("Invalid email format. Password is required");
  });

  it("uses the message of the API when there are no details", () => {
    const error = { message: "Invalid email or password", details: null };

    expect(extractErrorMessage(failure({ error }), "Oops")).toBe(
      "Invalid email or password",
    );
  });

  it("uses the fallback when the API did not answer", () => {
    expect(extractErrorMessage(failure("Bad Gateway"), "Oops")).toBe("Oops");
    expect(extractErrorMessage(new Error("timeout"), "Oops")).toBe("Oops");
  });
});

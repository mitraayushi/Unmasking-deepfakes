import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import LandingPage from "./pages/LandingPage";

test("renders landing hero", () => {
  render(
    <MemoryRouter>
      <LandingPage />
    </MemoryRouter>
  );
  expect(
    screen.getByRole("heading", { name: /deepfake detector/i })
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Try Demo" })).toBeInTheDocument();
});

import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import DefaultLayout from "@/components/DefaultLayout";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { tokens } from "./msw/fixtures";

/**
 * Renders a page the way App.tsx does: inside the theme provider and the
 * router, and for /app pages inside DefaultLayout, which loads the signed-in
 * user from GET /users/me.
 */
export const renderPage = (
  element: ReactElement,
  {
    path,
    url = path,
    inLayout = path.startsWith("/app/"),
  }: { path: string; url?: string; inLayout?: boolean }
) => {
  const route = inLayout ? (
    <Route path="/app" element={<DefaultLayout />}>
      <Route path={path.replace(/^\/app\//, "")} element={element} />
    </Route>
  ) : (
    <Route path={path} element={element} />
  );

  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[url]}>
        <Routes>
          {route}
          <Route path="/login" element={<p>login screen</p>} />
          {!inLayout && (
            <Route path="/app/dashboard" element={<p>dashboard screen</p>} />
          )}
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  );
};

/** What the app has after a sign-in. */
export const signIn = () => {
  localStorage.setItem("accessToken", tokens.accessToken);
  localStorage.setItem("refreshToken", tokens.refreshToken);
};

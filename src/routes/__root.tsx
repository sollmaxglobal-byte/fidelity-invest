import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { CartProvider, FitmentProvider } from "@/lib/store";
import { CurrencyProvider } from "@/lib/currency";
import { ProductOverridesProvider } from "@/lib/product-overrides";
import { SiteContentProvider } from "@/lib/site-content";
import { AnnouncementBar } from "@/components/store/AnnouncementBar";
import { SiteHeader } from "@/components/store/Header";
import { SiteFooter, Newsletter } from "@/components/store/Footer";
import { CartDrawer } from "@/components/store/CartDrawer";
import { TawkChat } from "@/components/store/TawkChat";
import { Toaster } from "@/components/ui/sonner";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan">
        Error 404 · Off chart
      </span>
      <h1 className="mt-4 font-display text-6xl">Not found</h1>
      <p className="mt-4 text-sm text-muted-foreground">
        That page is not on the manifest. It may have moved, or the part number does not exist.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-signal">
          Return to base
        </Link>
        <Link to="/new-outboard-parts" className="btn-ghost">
          Browse parts
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: unknown; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-signal">
        System fault
      </span>
      <h1 className="mt-4 font-display text-4xl">This page didn't load</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        Something interrupted the sequence. Try again, or return to the catalog.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="btn-signal"
        >
          Try again
        </button>
        <a href="/" className="btn-ghost">
          Go home
        </a>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Outboard Motors & Boat Parts | New, Used & Reconditioned Since 1970" },
      {
        name: "description",
        content:
          "New, used and remanufactured outboard motor parts, used outboard engines and new outboards from every major brand. Family owned in Scottsville, Kentucky since 1970.",
      },
      { name: "theme-color", content: "#1d3557" },
      { property: "og:title", content: "Outboard Motors & Boat Parts" },
      {
        property: "og:description",
        content:
          "Outboard motor parts, used outboard engines and new outboards from every major brand. Since 1970.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap",
      },
      { rel: "icon", type: "image/svg+xml", href: "/obparts-mark.svg" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  // The admin portal is a standalone surface: no storefront header, footer,
  // newsletter, cart drawer or chat widget.
  const standalone = pathname === "/admin" || pathname.startsWith("/admin/");

  return (
    <QueryClientProvider client={queryClient}>
      <SiteContentProvider>
        <CurrencyProvider>
          <ProductOverridesProvider>
            <CartProvider>
              <FitmentProvider>
                {standalone ? (
                  <div className="flex min-h-dvh flex-col bg-background">
                    <main className="flex-1">
                      <Outlet />
                    </main>
                  </div>
                ) : (
                  <>
                    <div className="flex min-h-dvh flex-col bg-background">
                      <AnnouncementBar />
                      <SiteHeader />
                      <main className="flex-1">
                        <Outlet />
                      </main>
                      <Newsletter />
                      <SiteFooter />
                    </div>
                    <CartDrawer />
                    <TawkChat />
                  </>
                )}
                <Toaster richColors position="top-right" />
              </FitmentProvider>
            </CartProvider>
          </ProductOverridesProvider>
        </CurrencyProvider>
      </SiteContentProvider>
    </QueryClientProvider>
  );
}

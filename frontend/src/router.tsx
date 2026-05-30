import {
  createRootRoute,
  createRoute,
  createRouter,
} from '@tanstack/react-router';
import RootComponent from './routes/root';
import LandingComponent from './routes/landing';
import LoginComponent from './routes/login';
import SignupComponent from './routes/signup';
import IndexComponent from './routes/index';
import AskComponent from './routes/ask';
import FaqDetailComponent from './routes/faqDetail';

// Create the root route
export const rootRoute = createRootRoute({
  component: RootComponent,
});

// Create child routes
export const landingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: LandingComponent,
});

export const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginComponent,
});

export const signupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/signup',
  component: SignupComponent,
});

export const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/feed',
  component: IndexComponent,
});

export const askRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/ask',
  component: AskComponent,
});

export const faqDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/faq/$faqId',
  component: FaqDetailComponent,
});

// Build the route tree
const routeTree = rootRoute.addChildren([
  landingRoute,
  loginRoute,
  signupRoute,
  indexRoute,
  askRoute,
  faqDetailRoute,
]);

// Instantiate the router
export const router = createRouter({
  routeTree,
});

// Register for TypeScript routing safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
export default router;

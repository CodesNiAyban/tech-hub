import {
  clerkMiddleware,
  createRouteMatcher
} from '@clerk/nextjs/server';

const isProtectedRoute = createRouteMatcher([
  '/course(.*)',
  '/home(.*)',
  '/teacher(.*)',
  '/pricing(.*)',
  '/user-profile(.*)',
  '/ai-quiz(.*)',
  '/mail(.*)'
]);

export default clerkMiddleware(async (auth, req) => {
  if (isProtectedRoute(req)) await auth.protect();
});

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
};

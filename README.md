# Movie Search Application - Take Home Challenge

## Overview

This is a full-stack movie search application that allows users to search for movies using the OMDb API and manage their favorite movies. The application consists of a NestJS backend and a Next.js frontend.

## Current Status

The application is **functional but has several issues** that need to be addressed. The codebase works for basic use cases but contains bugs, type safety issues, error handling problems, and code quality concerns that need attention.

Your task is to identify and fix bugs, refactor code, and improve the overall quality of the codebase. Some issues may only manifest under specific conditions or edge cases.

## Getting Started

### Prerequisites

- Node.js 18+ installed
- An OMDb API key (get one free at [omdbapi.com](http://www.omdbapi.com/apikey.aspx))

### Setup Instructions

1. **Backend Setup:**
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file in the `backend` directory:
   ```
   OMDB_API_KEY=your_api_key_here
   PORT=3001
   ```
   Start the backend:
   ```bash
   npm run start:dev
   ```

2. **Frontend Setup:**
   ```bash
   cd frontend
   npm install
   ```
   Start the frontend:
   ```bash
   npm run dev
   ```

3. Open your browser and navigate to `http://localhost:3000`

## Application Features

- Search for movies using the OMDb API
- Add movies to favorites
- Remove movies from favorites
- View paginated list of favorite movies
- Responsive UI design

## Your Task

Review the codebase systematically and address issues you find. You should:

1. **Identify Bugs**: Test the application thoroughly and identify bugs that affect functionality
2. **Fix Critical Issues**: Prioritize and fix bugs that cause crashes, incorrect behavior, or data inconsistencies
3. **Improve Error Handling**: Add proper error handling for API calls, user inputs, and edge cases
4. **Enhance Type Safety**: Fix TypeScript issues and ensure type consistency throughout the codebase
5. **Add Validation**: Implement input validation for user inputs and API parameters
6. **Refactor Code**: Improve code quality, remove duplication, and apply best practices
7. **Optimize Performance**: Address any performance issues you identify (unnecessary re-renders, inefficient queries, etc.)

**Note**: Some bugs may only appear under specific conditions. Test edge cases like empty states, invalid inputs, network failures, and rapid user interactions.

## Submission Guidelines

1. Fork or clone this repository
2. Make your changes
3. Document your changes in a `CHANGES.md` file explaining:
   - What issues you found
   - How you fixed them
   - Any refactoring you did
   - Any improvements you made
4. Submit your solution

## Time Limit

This challenge should be completable within **2 hours** for a senior developer.

## Notes

- **Testing is important**: Run the application and test various scenarios to identify issues
- **Focus on critical bugs first**: Prioritize bugs that affect core functionality
- **No new features needed**: Focus on fixing and improving existing code
- **End-to-end functionality**: Ensure all features work correctly after your changes
- **Production-ready code**: Apply best practices and ensure code quality

## Tips

- Start by running the application and testing all features
- Check browser console and server logs for errors
- Test edge cases (empty searches, invalid inputs, network issues)
- Review error handling in both frontend and backend
- Pay attention to type mismatches and TypeScript errors
- Consider race conditions and state synchronization issues

Good luck!

# Summary of Changes

### Critical Bugs Resolved

#### Backend
1. **HttpException Return Bug** - Fixed services returning `HttpException` instead of throwing them, which caused errors to be sent as 200 OK responses
2. **OMDb API Response Field** - Fixed check for `Response: "False"` (string) instead of boolean false
3. **Missing URL Encoding** - Added `encodeURIComponent` for search queries to handle special characters
4. **Stale Data Issue** - Implemented file watcher using chokidar to detect external file changes and reload favorites automatically
5. **Empty Favorites 404** - Changed to return empty array instead of throwing 404 error
6. **Missing Input Validation** - Added comprehensive Zod validation for all DTOs and query parameters
7. **File Operations Error Handling** - Added proper error handling and directory creation checks
8. **Case-Sensitive imdbID** - Implemented case-insensitive comparison for movie IDs

#### Frontend
9. **No Error Feedback** - Added toast notifications (sonner) for all user actions with success/error messages
10. **Race Conditions** - Fixed rapid favorite toggle clicks with loading state and request prevention
11. **Hardcoded API URL** - Moved to environment variable configuration
12. **Missing Loading States** - Added loading indicators for all async operations
13. **Type Mismatches** - Fixed inconsistent types between frontend and backend (totalResults, year field)
14. **Empty State Crashes** - Added proper empty state handling throughout

### Good Practices Applied

#### Architecture & Code Organization
- **Separation of Concerns**: Created dedicated `FavoritesService` separate from `MoviesService`
- **Single Responsibility**: Each service now has a clear, focused purpose
- **Dependency Injection**: Proper use of NestJS DI pattern with `ConfigService`
- **Modular Structure**: Better organization with constants, types, and services in separate files

#### Validation & Type Safety
- **Zod Schema Validation**: Implemented comprehensive validation using Zod for both backend and frontend
- **Global Validation Pipe**: Added `ZodValidationPipe` as global pipe in NestJS
- **Strict TypeScript**: Enhanced type safety with proper interfaces and type guards
- **Runtime Validation**: All API inputs validated at runtime, not just compile time

#### Error Handling & Resilience
- **Async File Operations**: Changed from sync to async file I/O for better performance
- **Graceful Degradation**: Service doesn't crash on file errors, maintains in-memory state
- **File Watcher**: Automatic reload when favorites.json changes externally
- **Proper Error Propagation**: Errors are thrown and caught appropriately throughout the stack
- **User-Friendly Messages**: Clear error messages displayed to users via toast notifications

#### Performance Optimizations
- **Memoization**: Used `useMemo` and `useCallback` to prevent unnecessary recalculations
- **Optimistic Updates**: Immediate UI feedback before API response
- **Debounced Search**: Reduced unnecessary API calls during typing
- **Efficient Array Operations**: Changed `find` to `some` and `filter` to `splice` where appropriate
- **Constants**: Extracted magic numbers (ITEMS_PER_PAGE) to shared constants

#### Configuration Management
- **Environment Variables**: All configuration externalized (API keys, URLs, ports, CORS origins)
- **ConfigService**: Centralized configuration management in NestJS
- **No Hardcoded Values**: Removed all hardcoded API keys, URLs, and configuration
- **Environment Files**: Proper .env file structure with documentation

#### Developer Experience
- **Logging**: Comprehensive logging with NestJS Logger throughout backend
- **React Query DevTools**: Enabled for easier debugging of queries and mutations
- **Consistent Code Style**: Prettier and ESLint applied throughout
- **Package Manager**: Migrated to pnpm for better performance and disk space usage

#### Testing Infrastructure
- **E2E Test Mocking**: Added chokidar mock for e2e tests
- **Test Configuration**: Updated jest-e2e.json with proper module name mapping
- **Type-Safe Tests**: Tests now benefit from improved TypeScript types

### Technical Improvements

#### Backend
- Bootstrap error handling with process.exit on failure
- Lifecycle hooks (`OnModuleInit`, `OnModuleDestroy`) for proper resource management
- Debounced file change detection to prevent reload storms
- Concurrent reload prevention with `isReloading` flag
- Directory creation before file writes
- Proper HTTP status codes and consistent response structures

#### Frontend
- Loading state management to prevent double-clicks
- Toast notifications for all mutations (add/remove favorites)
- Environment variable for backend API URL
- Proper error boundaries and fallback UI
- Constants file for shared values
- Better semantic HTML and accessibility

### Dependencies Added
- **Backend**: `zod`, `nestjs-zod`, `chokidar` (file watching)
- **Frontend**: `zod`, `sonner` (toast notifications)

All changes maintain backward compatibility and follow industry best practices for production-ready applications.
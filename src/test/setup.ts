import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'

// JSDOM has no scrolling implementation.
vi.stubGlobal('scrollTo', vi.fn())

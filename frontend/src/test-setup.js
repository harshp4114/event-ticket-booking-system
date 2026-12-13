import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// unmount between tests so screens don't pile up
afterEach(cleanup)

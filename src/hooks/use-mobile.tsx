/**
 * @fileOverview This hook provides a simple way to detect if the user
 * is currently on a mobile-sized screen. It's useful for rendering
 * different components or layouts based on the screen size.
 */

import * as React from "react"

// Defines the breakpoint for what is considered a "mobile" screen.
const MOBILE_BREAKPOINT = 768; // Corresponds to Tailwind's 'md' breakpoint.

/**
 * A custom React hook that returns `true` if the window width is less than
 * the mobile breakpoint, and `false` otherwise.
 *
 * @returns {boolean} `true` if the screen is mobile-sized, otherwise `false`.
 */
export function useIsMobile() {
  // State to store the mobile status. `undefined` on the server.
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    // This effect only runs on the client-side.
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    
    // Handler to update the state when the media query match changes.
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }

    // Add the event listener.
    mql.addEventListener("change", onChange)

    // Set the initial value.
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    
    // Cleanup function to remove the event listener when the component unmounts.
    return () => mql.removeEventListener("change", onChange)
  }, []) // Empty dependency array means this effect runs once on mount.

  return !!isMobile
}

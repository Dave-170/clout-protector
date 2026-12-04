import { createContext, useContext } from 'react'

/**
 * False in demo mode: demo usernames are made up, but they could still belong to real strangers,
 * so demo rows never link to Instagram.
 */
export const ProfileLinksContext = createContext(true)

export const useProfileLinks = () => useContext(ProfileLinksContext)

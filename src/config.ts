/**
 * Personal details used across the site. Edit these, push, and the site updates.
 * Leave a value empty ('') to hide the buttons that use it.
 */
export const PROFILE = {
  name: 'Mohammad Othman',
  email: 'MohammadOt@proton.me',
  linkedin: '', // e.g. 'https://www.linkedin.com/in/your-profile'
  github: 'https://github.com/Mohammad-Othman-del',
  /** The resume PDF inside the public/ folder. Replace that file to update the resume. */
  resumeFile: 'Mohammad Othman.pdf',
  /** The file name visitors get when they download it. */
  resumeDownloadName: 'Mohammad_Othman_Resume.pdf',
}

/** Works both locally and on GitHub Pages, because the site is built with relative paths. */
export const resumeUrl = import.meta.env.BASE_URL + encodeURIComponent(PROFILE.resumeFile)

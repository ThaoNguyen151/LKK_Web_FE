import { createTheme } from '@mui/material/styles'

export const adminTheme = createTheme({
  palette: {
    primary: { main: '#5a3bc4' },
    secondary: { main: '#ffac3f' },
    background: { default: '#f3f1f7', paper: '#ffffff' },
    text: { primary: '#3d3d3d' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Segoe UI", system-ui, sans-serif',
    h5: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 650 },
  },
})

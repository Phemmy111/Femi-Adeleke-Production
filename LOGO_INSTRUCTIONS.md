# Logo Integration Instructions

## Required Logo Files

Please place the following logo files in the specified directories:

### 1. Main Logo
- **File:** Your official Femi Adeleke Production logo (film-reel F symbol + wordmark)
- **Location:** `public/images/logo.png`
- **Format:** PNG with transparent background (recommended: 400x100px or similar aspect ratio)
- **Usage:** Header, footer, and other brand touchpoints

### 2. Favicon (Symbol Only)
- **File:** Extracted gold film-reel F symbol from the logo
- **Location:** `public/favicon.ico`
- **Format:** ICO (16x16, 32x32)

### 3. Apple Touch Icon
- **File:** Extracted gold film-reel F symbol
- **Location:** `public/apple-touch-icon.png`
- **Format:** PNG (180x180px)

### 4. Additional Favicon Sizes (Optional)
- `public/favicon-16x16.png` (16x16px)
- `public/favicon-32x32.png` (32x32px)
- `public/favicon-192x192.png` (192x192px)
- `public/favicon-512x512.png` (512x512px)

## How to Extract the Symbol

If your logo file contains both the symbol and wordmark:

1. Open the logo in an image editor (Photoshop, GIMP, Figma, etc.)
2. Crop and isolate the gold film-reel F symbol
3. Save as separate files for favicon sizes
4. Ensure the symbol is centered and has appropriate padding

## Mobile Logo (Optional)

For very narrow mobile screens, you may want to use only the symbol. Update the header in `app/page.tsx`:

```tsx
// Current implementation uses full logo:
<img src="/images/logo.png" alt="Femi Adeleke Production" className="h-10 w-auto" />

// For mobile-only symbol (if needed):
<img src="/images/logo-symbol.png" alt="Femi Adeleke Production" className="h-8 w-auto md:hidden" />
<img src="/images/logo.png" alt="Femi Adeleke Production" className="h-10 w-auto hidden md:block" />
```

## Brand Colors

The official brand colors are:
- **Cinematic Gold:** #F4B51B (approximate - match the actual logo)
- **Deep Navy:** #0a0a1a (current background)
- **White:** #FFFFFF

When creating light-background versions of the logo, use a careful color treatment that preserves the gold color while ensuring sufficient contrast.

## Implementation Status

✅ Header - Updated to use `/images/logo.png`
✅ Footer - Updated to use `/images/logo.png`
✅ Favicon metadata - Added to layout.tsx
✅ Font integration - Added Cormorant Garamond for editorial typography
✅ Hero text animation - Independent text slider created
⏳ Logo files - Awaiting placement by user

## Next Steps

1. Place your logo files in the directories specified above
2. Generate favicon assets from the symbol
3. Test the logo appearance on desktop, tablet, and mobile
4. Verify favicon appears in browser tab
5. Check Voice Studio and admin areas for logo usage

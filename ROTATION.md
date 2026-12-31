# Aurelle • 360° Services

This update fits the existing Aurelle Services section (Step 9).

1. In Windows, right-click the ZIP and choose Extract All. Open the extracted folder.
2. In VS Code, open your Aurelle project at the folder containing package.json. Copy the new components/orbit folder into your existing components folder.
3. Back up components/sections/Services.tsx and replace it with the supplied version. Keep the existing Services.module.css, config/services.ts and public/services files.
4. Run `npm run dev` if the server is stopped, then open Services. No extra packages are needed.

If you have edited Services.tsx yourself, keep your changes. Import `OrbitView` from `@/components/orbit/OrbitView` and replace just the old visual div and its images with the following JSX.

```tsx
<OrbitView drawing={services[active].drawing} title={services[active].title} />
```

## Try it

Move across the model to rotate and move vertically to tilt. Drag for finer control. After dragging, move out of the viewing area and back in to resume hover. On touchscreens swipe sideways, or scroll vertically to continue down the page.

The buttons turn the model by 30° or reset it. With the model focused, use the arrow keys to turn or tilt, and Home to reset. Double-click also resets. Reduced motion disables automatic hover rotation and smoothing.

## Adapt it for a client

Edit the copy in config/services.ts. The three existing drawing paths select the models. A custom path displays its static image until you add matching geometry in components/orbit/models.ts. The 3D drawings are concepts with illustrative side and rear details. For an accurate building, use plans or reference views for each side. The interior walls fade near the camera so you can see the furniture.

To undo this update, restore the original Services.tsx and remove the new orbit folder.

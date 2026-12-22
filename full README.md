# EMT 5203 — 2D Stress & Strain Rosette Analyser

**Live app:** https://kasilo-coder.github.io/EMT-5203-Experimental-Stress-Analysis/

**Repo:** https://github.com/kasilo-coder/EMT-5203-Experimental-Stress-Analysis

A single-page web application for two-dimensional stress analysis and strain
rosette reduction, developed for the EMT 5203 Experimental Stress Analysis
practical exercise at Dedan Kimathi University of Technology.

---

## 1. How to run

- **Online:** open the live app link above.
- **Locally:** download `index.html` and `app.js` into the same folder, then
  open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari).
  No server, no build step, no dependencies.

---

## 2. Sign conventions

- Normal stresses σx, σy: **tension positive**.
- Shear stress τxy: positive when acting on the **+x face** in the **+y direction**
  (standard tensor convention, τyx = τxy).
- Plane angle θ: measured **counter-clockwise from the +x axis** to the plane
  normal x′.
- Mohr's circle: σ positive to the right, **τ plotted positive downward**. With
  this choice, a CCW rotation of 2θ on the circle corresponds to a CCW rotation
  θ of the physical element.
- Strains: ε tension positive; γxy is **engineering shear strain**
  (γxy = 2εxy).

---

## 3. Equations

### 3.1 Stress transformation

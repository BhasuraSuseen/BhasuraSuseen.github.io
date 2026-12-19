---
img: assets/img/splats-car.webp
term: Fall
team: [Bhasura Gunawardhana, Sina Alidoust Salimi, Erik Priest]
demos:
  - {id: dYvGURpVhzA, label: Car deformation}
  - {id: t7hARhrQ5zU, label: Curve editing, poster: splats-edit.webp}
  - {id: SZcnO2lwDek, label: Edge editor, poster: splats-curves.webp}
  - {id: f9rk8xLn8Wc, label: Clay model, poster: splats-clay.webp}
---

<section class="process">
  <h2>From images to editable curves</h2>
  <p>Moving a car’s roof should be as simple as dragging a handle. We built a prototype that gives a Gaussian splat a set of editable 3D curves. Each control point influences nearby Gaussians, so moving the point changes the shape of the object in real time.</p>
  <a href="/assets/img/splats-pipeline.png" aria-label="Open the full-resolution pipeline diagram">
    <img loading="lazy" width="2048" height="720" src="/assets/img/splats-pipeline.png" alt="Multi-view images feed two branches. One builds the 3D Gaussian splat. The other detects edges and fits parametric 3D curves. The renderer combines them and redraws the splat after each curve edit.">
    <span>View full-size pipeline ↗</span>
  </a>
  <h2>Testing the deformation</h2>
  <p>We tested the editor on a car and a hand-built clay model. We used CurveGaussian to recover curves from image edges and Spark to display the curves over the splat. Distance-based weights worked for local edits, but some parts of the surface moved less than the control points.</p>
</section>

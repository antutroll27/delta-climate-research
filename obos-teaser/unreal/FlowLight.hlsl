// Custom material expression, Float3 emissive. DistanceM follows the spline.
// Inputs DistanceM, Seconds, Across (UV across strip, 0..1), Tint (float3).
float along = frac((DistanceM - Seconds*23.)/51.);
float edge = 1.-smoothstep(.15,.5,abs(Across-.5));
float streak = smoothstep(.45,.95,along)*(1.-smoothstep(.95,1.,along));
return Tint * edge * (.45+6.*streak);

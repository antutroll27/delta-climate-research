// Custom material expression, Float3 emissive on a local unlit study disc.
// Inputs OffsetM (float2 relative to site), Seconds (float), Tint (float3).
float radius=length(OffsetM);
float d=radius/150.;
float aa=max(fwidth(radius),.15);
float rim=1.-smoothstep(.24,.24+aa,abs(radius-150.));
float scan=frac(d*3.-Seconds*.97);
float ping=(1.-smoothstep(0.,.035,abs(scan-.5)))*saturate(1.-d);
return Tint*(2.*rim+3.*ping);

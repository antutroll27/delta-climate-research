// Custom material expression, Float3 output, world-space normal.
// Inputs XY (float2, metres in local map frame), Seconds (float).
float2 slope = 0;
float2 d0 = normalize(float2(.47, .88));
float2 d1 = normalize(float2(-.71,.7));
float2 d2 = normalize(float2(.16,1.));
float2 d3 = normalize(float2(.97,-.24));
float4 k = 6.2831853 / float4(7.8,3.2,1.38,.61);
float4 phase = k*float4(dot(XY,d0),dot(XY,d1),dot(XY,d2),dot(XY,d3))
            - sqrt(9.81*k)*Seconds;
float4 s = k*float4(.067,.026,.011,.003)*cos(phase);
slope = s.x*d0+s.y*d1+s.z*d2+s.w*d3;
return normalize(float3(-slope,1.));

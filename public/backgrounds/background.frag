#version 330

layout(std140) uniform ThemeBackgroundData {
    float time;
    vec2 mouse;
    vec2 resolution;
};
layout(location = 0) out vec4 fragColor;

// Coordinates and RGB values use the original 1920 x 1080 artwork as a guide.
float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

float sq(float x) { return x * x; }

float inside(float distanceToEdge, float feather) {
    return 1.0 - smoothstep(-feather, feather, distanceToEdge);
}

float glow(vec2 p, vec2 center, vec2 radii) {
    vec2 d = (p - center) / radii;
    return exp(-dot(d, d));
}

vec3 nebula(vec2 p) {
    // Let the translucent folds move independently of the stars.
    float x = p.x + 14.0 * sin(time * 0.13 + p.y * 0.005);
    float y = p.y + 10.0 * sin(time * 0.17 + p.x * 0.006);
    vec2 q = vec2(x, y);
    vec3 c = vec3(5, 7, 17);
    c += vec3(3, 4, 13) * inside(y - 333.0, 240.0);
    c += vec3(16, 10, 22) * inside(x - 600.0, 375.0);
    c += vec3(32, 20, 38) * glow(q, vec2(1430, 1190), vec2(690, 235));
    c += vec3(31, 33, 46) * glow(q, vec2(1950, 1140), vec2(360, 193));

    // The upper blue veil has a scalloped crest and a long diagonal lower edge.
    float crest = 68.0 + 45.0 * exp(-sq((x-850.0)/160.0))
        + 0.0011 * sq(min(0.0, x-585.0)) - 180.0 * smoothstep(900.0,1110.0,x);
    float coast = 1190.0 - 0.87*x + 0.00071*sq(max(0.0,x-1020.0));
    float veil = inside(crest-y, 6.0) * inside(y-coast, 18.0)
        * smoothstep(130.0,450.0,x);
    c += vec3(9, 12, 26) * veil;
    c += vec3(18, 12, 25) * veil * exp(-sq((x+0.58*y-1290.0)/152.0));
    c += vec3(7, 11, 34) * glow(q, vec2(903,205), vec2(195,64));
    c += vec3(20, 16, 33) * glow(q, vec2(1100,240), vec2(61,38));
    c += vec3(7, 6, 16) * inside(y-60.0+48.0*cos((x-1630.0)/105.0), 8.0)
        * smoothstep(1300.0,1530.0,x);

    // Violet glass at upper left, bounded by a sharp curved tip.
    float tip = 650.0 - 0.00054*sq(y-550.0);
    float petal = inside(x-tip,1.2) * inside(y-1.05*x+218.0,1.5);
    c += vec3(26, 13, 24) * petal * smoothstep(325.0,620.0,x) * smoothstep(-10.0,145.0,1.05*x-y-218.0);
    c += vec3(22, 15, 24) * inside(y-97.0,87.0) * inside(x-387.0,96.0);
    c += vec3(8, 3, 6) * inside(length((q-vec2(180,560))/vec2(715,475))-1.0,0.003)
        * smoothstep(250.0,650.0,x) * inside(y-485.0,185.0);
    float fold = x - 360.0 - 0.30*y - 0.00000071*sq(y)*y;
    c += vec3(22, 14, 34) * exp(-sq(fold/59.0)-sq((y-190.0)/150.0));
    c += vec3(15, 13, 37) * exp(-sq((x-466.0-0.0022*sq(y-310.0))/77.0)
        -sq((y-535.0)/163.0));
    c += vec3(13, 12, 28) * glow(q,vec2(655,589),vec2(116,81));

    // Intersecting arcs in the lower half.
    float arch = length((q-vec2(939,741))/vec2(430,354));
    c += vec3(13, 8, 24) * inside(arch-1.0,0.09) * smoothstep(820.0,1240.0,x)
        * smoothstep(0.48,0.94,arch);
    c += vec3(15, 8, 26) * glow(q, vec2(1360,779), vec2(202,236));
    float slope = x + 0.86*y;
    float ribbon = inside(abs(slope-1475.0)-149.0,59.0) * inside(y-997.0,80.0)
        * smoothstep(350.0,594.0,y);
    c += vec3(18, 21, 39) * ribbon;
    c += vec3(8, 7, 15) * glow(q,vec2(1003,689),vec2(340,330));
    c += vec3(12, 7, 18) * glow(q,vec2(801,219),vec2(149,75))
        * smoothstep(810.0,885.0,slope);
    c += vec3(12, 12, 28) * glow(q,vec2(642,551),vec2(212,159))
        * inside(slope-1185.0,10.0);
    c *= 1.0 - 0.32 * inside(abs(slope-1247.0)-54.0,15.0)
        * smoothstep(550.0,742.0,y);
    c += vec3(8, 2, 23) * ribbon * smoothstep(1450.0,1540.0,slope);
    float ridge = 391.0 + 0.00079*sq(x-1150.0);
    c += vec3(15, 9, 22) * inside(ridge-y,3.0) * inside(y-ridge-40.0,30.0)
        * glow(q,vec2(921,519),vec2(403,308));
    c += vec3(37, 23, 47) * exp(-sq((y-0.62*x-229.0)/60.0)-sq((x-1060.0)/194.0));

    // Lavender crescent along the left edge.
    float arc = length(q-vec2(-70,1120));
    c += vec3(29, 18, 28) * inside(arc-550.0,88.0) * inside(y-x-877.0,110.0);
    c += vec3(57, 46, 72) * inside(arc-630.0,39.0) * smoothstep(448.0,567.0,arc)
        * inside(y-781.0,108.0) * inside(x-365.0,141.0);
    c += vec3(16, 10, 20) * exp(-sq((length(q-vec2(-53,680))-428.0)/79.0))
        * inside(y-641.0,164.0);
    c += vec3(32, 16, 46) * glow(q,vec2(389,945),vec2(205,267));
    c += vec3(24, 19, 33) * glow(q,vec2(648,1105),vec2(304,191));
    c += vec3(24, 24, 50) * glow(q,vec2(493,728),vec2(239,84))
        * inside(slope-1190.0,22.0);
    c += vec3(10, 5, 18) * glow(q,vec2(435,1035),vec2(174,153))
        * smoothstep(1220.0,1260.0,slope);
    c *= 1.0 - 0.29 * smoothstep(62.0,93.0,y-0.83*x)
        * glow(q,vec2(642,737),vec2(395,193));
    c += vec3(23, 16, 35) * exp(-sq((x-0.43*y+128.0)/82.0)-sq((y-886.0)/240.0));
    return c;
}

// One star per cell. Keep its footprint inside the cell, avoiding neighbour scans.
float stars(vec2 p, float pitch, float density, float aa) {
    vec2 cell = floor(p/pitch);
    float seed = hash21(cell);
    if (seed >= density) return 0.0;
    vec2 offset = vec2(hash21(cell+19.5),hash21(cell+53.2))-0.5;
    vec2 d = (fract(p/pitch)-0.5)*pitch - offset*(pitch-5.0);
    float pulse = 0.78 + 0.22*sin(time*(0.6+seed*2.0)+offset.x*85.0);
    return inside(length(d)-1.65,aa) * pulse * (0.69+offset.y*0.64);
}

vec3 starField(vec2 p, vec2 screen, float aa) {
    float x = p.x, y = p.y;
    float clusters = glow(p,vec2(106,117),vec2(100,163))
        + glow(p,vec2(542,129),vec2(80,310))
        + glow(p,vec2(1504,1043),vec2(507,72))
        + glow(p,vec2(1370,120),vec2(207,110));
    clusters += exp(-sq((x-204.0-0.29*y)/68.0)-sq((y-493.0)/274.0));
    clusters += 0.35*glow(p,vec2(1742,669),vec2(135,90))
        + 0.36*glow(p,vec2(898,814),vec2(125,97));
    float s = stars(screen,24.0,0.013+0.31*clusters,aa)
        + stars(screen+vec2(21,56),14.0,0.21*clusters,aa);
    return vec3(196,165,216) * min(s,1.0);
}

vec3 flare(vec2 d, float r, float tilt, float phase, vec3 color, float aa) {
    if (dot(d,d)>10000.0) return vec3(0);
    float pulse = 0.88+0.12*sin(time*1.4+phase);
    vec2 q = vec2(d.x+tilt*d.y,d.y-tilt*d.x)/r;
    float rays = exp(-sq(q.x/0.51)-sq(q.y/6.0)) + exp(-sq(q.y/0.38)-sq(q.x/3.8));
    float halo = exp(-dot(q,q)*0.18);
    float core = inside(length(d)-r,aa);
    return color * pulse * mix(0.32*rays+0.18*halo,1.0,core);
}

vec3 planet(vec3 sky, vec2 d, bool ringed, float aa) {
    if (dot(d,d)>21000.0) return sky;
    float r = ringed ? 69.0 : 65.0;
    float x = d.x, y = d.y;
    float drift = 2.5*sin(time*0.23);
    vec3 surface;
    float edge;
    if (ringed) {
        // Rotate into the orbital plane. Normalize the ellipse distance for an even stroke.
        vec2 q = vec2(0.954*x+0.30*y,0.954*y-0.30*x+7.0);
        vec2 axes = vec2(18,119);
        vec2 n = q/axes;
        float distanceToRing = abs(dot(n,n)-1.0)/max(0.001,2.0*length(n/axes));
        float ring = inside(distanceToRing-2.9,aa) * smoothstep(59.0,68.0,abs(q.y));
        sky = mix(sky,vec3(68,58,101),ring);
        edge = x + 42.0 - 0.0047*y*y + drift;
        float band = inside(y+0.42*x+29.0,aa);
        vec3 light = mix(vec3(72,64,121),vec3(36,26,78),band);
        surface = mix(light,vec3(25,17,52),smoothstep(-aa,aa,edge));
        float diagonal = inside(x+0.69*y-9.0,aa);
        surface = mix(surface,vec3(51,42,79),diagonal*(1.0-band)*smoothstep(-aa,aa,edge));
        surface = mix(surface,vec3(45,37,72),inside(abs(q.x+18.0)-3.0,aa)*inside(y+27.0,aa));
        edge = x+0.69*y-9.0;
    } else {
        edge = x-17.0+0.33*y+0.002*y*y+drift;
        float bands = inside(abs(y+0.76*x+8.0)-15.0,aa) * inside(x+0.91*y-1.0,aa)
            + inside(abs(y+0.78*x-44.0)-17.0,aa)
            + inside(abs(y+0.93*x+56.0)-3.0,aa);
        vec3 shadow = mix(vec3(81,48,105),vec3(105,77,137),bands);
        vec3 lit = mix(vec3(110,76,157),vec3(146,124,188),bands);
        surface = mix(shadow,lit,smoothstep(-aa,aa,edge));
    }
    float grain = hash21(floor(d/2.3));
    float dust = inside(abs(edge+5.0)-12.0,10.0)*smoothstep(-19.0,36.0,y);
    surface = mix(surface,ringed ? vec3(19,13,40) : vec3(66,36,89),step(grain,0.36*dust));
    return mix(sky,surface,inside(length(d)-r,aa));
}

void main() {
    // Anchor the composition to the viewport but keep the individual objects round.
    vec2 canvas = vec2(1920,1080);
    vec2 scale = resolution/canvas;
    float pixel = 1.0/min(scale.x,scale.y);
    vec2 screen = vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y);
    vec2 p = screen/scale;
    vec2 metric = scale*pixel;
    float aa = max(0.65,pixel*0.75);
    vec3 c = nebula(p) + starField(p,screen*pixel,aa);
    c = planet(c,(p-vec2(404,805.0+4.0*sin(time*0.29)))*metric,false,aa);
    c = planet(c,(p-vec2(1762,295.0-3.0*sin(time*0.22)))*metric,true,aa);
    c += flare((p-vec2(541,675))*metric,10.0,0.15,0.0,vec3(151,120,166),aa);
    c += flare((p-vec2(1468,83))*metric,6.0,0.26,1.4,vec3(194,177,199),aa);
    c += flare((p-vec2(1621,117))*metric,8.0,-0.09,2.6,vec3(211,191,216),aa);
    c += flare((p-vec2(1339,979))*metric,7.0,-0.10,4.1,vec3(151,134,160),aa);
    // Static sub-level dither keeps slow gradients from forming visible bands.
    c += hash21(gl_FragCoord.xy)-0.5;
    fragColor = vec4(c/255.0,1.0);
}

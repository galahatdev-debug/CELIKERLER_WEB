/* Çelikerler 3B altyapısı: WebGL2 ile çelik çubuk ve panel çizer. Kütüphane gerekmez.
   Parçalar kor halinde gelir, yerine oturunca soğur. */
window.CLK3D = (function () {
  'use strict';
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, ss = function (a, b, x) { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  function mul(a, b) { var o = new Float32Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) for (var k = 0; k < 4; k++) o[i * 4 + j] += b[i * 4 + k] * a[k * 4 + j]; return o; }
  function nrm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function crs(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  /* renkler: 0 boyalı çelik 1 bordo 2 grafit 3 ışık 4 beyaz sac 5 lacivert sac 6 ahşap 7 cam 8 çim 9 beton 10 turkuaz 11 sarı 12 mavi panel 13 galvaniz 14 kor 15 kum 16 ışıklık 17 krem 18 antrasit 19 kiremit
     doku = renk + 32 * n: 1 yalı kaplama 2 kiremit 3 ahşap 4 oluklu sac. d >= 2 olan çubuklar kaplamayla birlikte gelir. */
  var RENK = [.40, .44, .49, .46, .06, .09, .17, .19, .22, 1, .86, .55, .90, .905, .91, .11, .18, .34, .55, .39, .25, .30, .38, .45, .48, .55, .40, .77, .775, .78, .16, .52, .64, .84, .62, .18, .32, .46, .64, .68, .70, .73, 1, .36, .06, .77, .71, .63, .82, .89, .94, .90, .87, .81, .24, .26, .29, .50, .21, .15, .82, .27, .11, .42, .24, .16, .13, .37, .26, .12, .29, .62, .90, .92, .94];
  var ORTAM = {
    gun: { ufuk: [.945, .955, .97], gok: [.87, .91, .955], yer: [.925, .937, .955], golge: [.52, .56, .64], cizgi: [0, 0, 0], amb: [.50, .55, .63], dif: [1.32, 1.24, 1.12] },
    ocak: { ufuk: [.075, .12, .25], gok: [.018, .035, .10], yer: [.055, .09, .19], golge: [.022, .04, .095], cizgi: [0, 0, 0], amb: [.26, .33, .50], dif: [1.35, 1.2, 1.05] }
  };
  var GECE = [.15, .19, .33, .025, .045, .12, .085, .11, .20, .03, .04, .09, 0, 0, 0, .25, .31, .48, .36, .42, .62];
  function bar(M, a, b, w, h, t, d) { M.push(a[0], a[1], a[2], b[0], b[1], b[2], w, h, t || 0, d || 0); }
  function quad(K, p, d, t, z) {
    var c = [0, 1, 2].map(function (j) { return (p[0][j] + p[1][j] + p[2][j] + p[3][j]) / 4; }); z = z && z < .98 ? z : 1.001;
    p = p.map(function (q) { return q.map(function (x, j) { return c[j] + (x - c[j]) * z; }); });
    var e1 = p[1].map(function (x, j) { return x - p[0][j]; }), e2 = p[3].map(function (x, j) { return x - p[0][j]; }), n = nrm(crs(e1, e2));
    [0, 1, 2, 0, 2, 3].forEach(function (j) { K.push(p[j][0], p[j][1], p[j][2], n[0], n[1], n[2], c[0], c[1], c[2], d, t); });
  }
  function kutu(F, y0, y1, z0, z1) {
    var lo = [0, y0, z0], hi = [1, y1, z1]; [[0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0]].forEach(function (n) {
      var a = n[0] ? 0 : n[1] ? 1 : 2, u = (a + 1) % 3, v = (a + 2) % 3;
      [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(function (q) { var c = [0, 0, 0]; c[a] = n[a] > 0 ? hi[a] : lo[a]; c[u] = q[0] ? hi[u] : lo[u]; c[v] = q[1] ? hi[v] : lo[v]; F.push(c[0], c[1], c[2], n[0], n[1], n[2]); });
    }); return F;
  }
  var SM = 2048;
  function motor(cv, ortam) {
    var gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
    var O = ORTAM[ortam] || ORTAM.gun, P1, P2, P3, D1, D3, vb, vi, vq, vk, bm, bi, bk, sf, st, df, dt, dw = 0, dh = 0, nb = 0, ni = 0, nk = 0, sM = [], sK = [], ok = true, L = nrm([.52, .80, .50]), qual = 1.7, slow = 0, old = 0, LV = null, key = '', top = 1;
    var ZR = new Float32Array([].concat(O.ufuk, O.gok, O.yer, O.golge, O.cizgi, O.amb, O.dif)), ZN = new Float32Array(ZR), son = null, sH = null, gR = 1, gX = 1, SIC = [.965, .865, .79, .67, .74, .86, .91, .875, .855, .46, .46, .56, 0, 0, 0, .46, .46, .58, 1.42, .92, .56];
    /* saat verilirse güneş doğudan batıya döner */
    function yon() { var a = sH == null ? 0 : Math.max(.16, Math.min(Math.PI - .16, (sH - 6) / 13 * Math.PI)); L = sH == null ? nrm([.52, .80, .50]) : nrm([Math.cos(a) * .95, Math.sin(a) * .85 + .06, .48]); [P1, P2, P3].forEach(function (p) { gl.useProgram(p.p); gl.uniform3fv(p.u.L, L); }); isikY(); }
    function isikY() { var R = gR, z = L, x = nrm(crs([0, 1, 0], z)), y = crs(z, x), c = [0, top * .45, 0], e = function (v) { return v[0] * c[0] + v[1] * c[1] + v[2] * c[2]; }, r = R * 1.6; LV = new Float32Array([x[0] / R, y[0] / R, -z[0] / r, 0, x[1] / R, y[1] / R, -z[1] / r, 0, x[2] / R, y[2] / R, -z[2] / r, 0, -e(x) / R, -e(y) / R, e(z) / r, 1]); key = ''; }
    function prog(v, f) {
      var p = gl.createProgram();[[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (x) { var o = gl.createShader(x[0]); gl.shaderSource(o, '#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n' + x[1]); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); });
      gl.linkProgram(p); var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0; for (var i = 0; i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); } return { p: p, u: u };
    }
    var ORT = 'uniform vec3 Z[7];uniform mat4 VP;uniform mat4 LV;uniform sampler2DShadow S;uniform sampler2D D;uniform vec3 L;uniform int Q;uniform float GC;uniform float NR;uniform vec4 IC;vec3 sky(float y){return mix(Z[0],Z[1],smoothstep(0.,1.,clamp(y,0.,1.)));}' +
      'float ign(){return fract(52.98292*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}float lin(float z){return 2.*NR*50./(50.+NR-(z*2.-1.)*(50.-NR));}' +
      /* yumuşak gölge */
      'float gol(vec3 p,vec3 n){vec4 q=LV*vec4(p+n*.007,1.);vec3 c=q.xyz*.5+.5;if(any(greaterThan(abs(c-.5),vec3(.499))))return 1.;float a=ign()*6.283,s=0.;for(int i=0;i<Q;i++){float r=sqrt((float(i)+.5)/float(Q))*2.6/2048.,b=a+float(i)*2.39996;s+=texture(S,vec3(c.xy+r*vec2(cos(b),sin(b)),c.z-.0012));}return s/float(Q);}' +
      /* köşe karartması */
      'float kose(vec3 p,vec3 n){float a=ign()*6.283,s=0.,w=0.;vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0,1,0)):cross(n,vec3(1,0,0))),b=cross(n,t);for(int i=0;i<Q;i++){float u=(float(i)+.5)/float(Q),h=a+float(i)*2.39996,r=mix(.02,.24,u*u);vec3 d=normalize(n*(.35+.65*(1.-u))+(t*cos(h)+b*sin(h))*.9);vec4 q=VP*vec4(p+n*.004+d*r,1.);vec3 c=q.xyz/q.w*.5+.5;float z=lin(texture(D,c.xy).r),f=q.w-z;s+=f>.006?smoothstep(r*3.+.05,r*.7,f):0.;w+=1.;}return 1.-.82*s/w;}';
    function doku(fmt, w, h, cmp) { var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, fmt, w, h, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); [[gl.TEXTURE_MIN_FILTER, cmp ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_MAG_FILTER, cmp ? gl.LINEAR : gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); }); if (cmp) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); return t; }
    function hedef(f, t) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
    function init() {
      var FS = ORT + 'in vec3 w;in vec3 N;flat in float t;uniform vec3 E;uniform vec3 R[25];out vec4 o;float cz(float x,float k){float f=fwidth(x);return smoothstep(k+f,k,abs(fract(x-.5)-.5))*clamp(1.4-f*2.4,0.,1.);}' +
        'void main(){vec3 g=normalize(N),v=normalize(E-w);if(dot(g,v)<0.)g=-g;vec3 n=g;int tt=int(t+.5),ti=tt&31,dk=tt>>5;vec3 al=pow(R[ti],vec3(2.2));bool kd=abs(E.x)<IC.x&&abs(E.z)<IC.y&&E.y<IC.w;if(kd&&dk==4)al=vec3(.70,.71,.72);vec3 sx=abs(g.y)>.97?vec3(1,0,0):normalize(cross(vec3(0,1,0),g)),sy=cross(g,sx);float a=dot(w,sx),b=dot(w,sy);' +
        'if(dk==1){float y=w.y/.0225,f=fwidth(y);al*=1.-.42*cz(y,.05);n=normalize(n+vec3(0,-.16,0)*clamp(1.-f,0.,1.)*(fract(y)-.5));}' +
        'if(dk==2){float r=b/.036,c=a/.026,k=clamp(1.2-fwidth(c)*2.,0.,1.);n=normalize(n+sx*sin(c*6.283)*.38*k);al*=(1.-.38*cz(r,.06))*(1.+.10*k*cos(c*6.283))*(1.+.10*(fract(sin(dot(floor(vec2(r,c)),vec2(12.9,78.2)))*437.5)-.5)*k);}' +
        'if(dk==3){float r=(abs(g.y)>.6?w.z:w.x+w.z)/.016;al*=(1.-.4*cz(r,.05))*(1.+.22*(fract(sin(floor(r)*91.7)*437.5)-.5));}' +
        'if(dk==4){float c=a/.021,k=clamp(1.3-fwidth(c)*2.2,0.,1.),q=smoothstep(.0,.16,fract(c))-smoothstep(.42,.58,fract(c));n=normalize(n+sx*(smoothstep(.0,.08,fract(c))-smoothstep(.08,.16,fract(c))-smoothstep(.42,.5,fract(c))+smoothstep(.5,.58,fract(c)))*.55*k);al*=mix(1.,.93+.07*q,k)*(1.-.22*cz(a/.084,.02));}' +
        'if(ti==9&&g.y>.5)al*=.97+.06*fract(sin(dot(floor(w.xz*180.),vec2(12.9,78.2)))*437.5);' +
        'float nl=dot(n,L),sh=dot(g,L)>0.?gol(w,g):0.,ao=kose(w,g),df=max(nl,0.)*sh,sk=.5+.5*n.y,fr=pow(1.-max(dot(n,v),0.),5.);vec3 am=pow(Z[5],vec3(1.5)),di=pow(Z[6],vec3(1.5)),r=reflect(-v,n);' +
        'vec3 c=al*(am*mix(.72,1.35,sk)*ao+di*df*1.05);vec3 cv=pow(mix(Z[2]*.82,sky(r.y),smoothstep(-.12,.12,r.y)),vec3(2.2));if(ti==7)cv*=.42;float ay=ti==7?.30:ti==13?.20:(ti==0||ti==4||ti==5||ti==18||ti==2||ti>20)?.055:.02;c=mix(c,cv,(ay+(1.-ay)*fr*(ti==7?.8:.28))*mix(.35,1.,ao));' +
        'c+=di*sh*pow(max(dot(n,normalize(L+v)),0.),ti==7?180.:42.)*(ti==7?.9:.09);if(ti==16)c+=al*.12*(1.-GC);if(GC>0.){vec3 sc=vec3(1.,.70,.40),sd=vec3(1.,.84,.66);if(ti==7&&dot(E-w,E-w)>0.){bool dis=abs(E.x)>IC.x||abs(E.z)>IC.y;if(dis)c+=sc*GC*(.75+.5*fract(sin(dot(floor(w*9.),vec3(12.9,78.2,37.7)))*437.5));}if(ti==16)c+=sc*GC*.55;if(ti==24)c+=vec3(2.6,2.7,2.9)*GC;vec3 iw=smoothstep(vec3(0.),vec3(.012),vec3(IC.x-abs(w.x),IC.y-abs(w.z),IC.z-w.y+(IC.w-IC.z)*(1.-abs(w.z)/max(IC.y,.01))));float ii=kd?1.:iw.x*iw.y*iw.z;if(kd||g.y<.55||w.y<.05)c+=al*(kd?sd:sc)*GC*ii*(kd?(g.y>.55?.95:1.7):1.3)*ao;}if(ti==3||ti==14)c=al*1.3;c*=kd?mix(1.55,.95,GC):.80;c=c*(1.+c*.10)/(1.+c*.45);o=vec4(mix(pow(c,vec3(1./2.2)),Z[0],smoothstep(2.6,6.4,length(w.xz))*.7),1.);}';
      var V1 = 'layout(location=0)in vec3 c;layout(location=1)in vec3 n;layout(location=2)in vec3 a;layout(location=3)in vec3 b;layout(location=4)in vec4 k;uniform mat4 V;uniform float T;uniform float C;uniform float KX;out vec3 w;out vec3 N;flat out float t;invariant gl_Position;' +
        'void main(){float kp=step(1.99,k.w),p=clamp((mix(T,C,kp)-k.w+kp*2.)/.1,0.,1.);p=1.-pow(1.-p,3.);vec3 d=b-a;if(kp>.5)p*=d.x>.1?clamp((KX-a.x)/d.x,0.,1.):1.-smoothstep(KX-.05,KX+.05,(a.x+b.x)*.5);float l=length(d);vec3 x=d/max(l,1e-5);vec3 u=abs(x.y)>.98?vec3(1,0,0):vec3(0,1,0);vec3 z=normalize(cross(x,u));vec3 y=cross(z,x);' +
        'vec3 q=a+x*c.x*l*p+z*c.z*k.x+y*c.y*k.y;q.y+=(1.-p)*.1;w=q;N=x*n.x+y*n.y+z*n.z;t=k.z;gl_Position=V*vec4(q,1.);if(p<=0.)gl_Position=vec4(2.,2.,2.,0.);}';
      var V3 = 'layout(location=0)in vec3 a;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in vec2 k;uniform mat4 V;uniform float T;uniform float KX;out vec3 w;out vec3 N;flat out float t;invariant gl_Position;' +
        'void main(){float p=clamp((T-k.x)/.14,0.,1.);p=1.-pow(1.-p,3.);p*=1.-smoothstep(KX-.05,KX+.05,c.x);vec3 q=c+(a-c)*mix(.7,1.,p)+n*(1.-p)*.16;w=q;N=n;t=k.y;gl_Position=V*vec4(q,1.);if(p<=.02)gl_Position=vec4(2.,2.,2.,0.);}';
      P1 = prog(V1, FS); P3 = prog(V3, FS); D1 = prog(V1, 'void main(){}'); D3 = prog(V3, 'void main(){}');
      P2 = prog('layout(location=0)in vec2 c;uniform mat4 V;uniform float H;out vec2 q;out float s;void main(){q=c*14.;s=c.y*.5+.5;gl_Position=H>.5?vec4(c,.9999,1.):V*vec4(q.x,0.,q.y,1.);}',
        ORT + 'in vec2 q;in float s;uniform float H;uniform float hz;out vec4 o;void main(){float ns=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/255.;if(H>.5){float y=(s-hz)/max(1.-hz,.05);o=vec4(sky(y)+ns,1.);return;}' +
        'float r=length(q);vec3 g=mix(Z[2],Z[0],smoothstep(1.2,6.,r));vec2 bd=max(abs(q)-IC.xy,0.);float isik=GC*exp(-length(bd)*3.4)*step(.01,IC.x);if(r<4.5){vec3 p=vec3(q.x,0.,q.y);float a=gol(p,vec3(0,1,0)),k=kose(p,vec3(0,1,0));g=mix(Z[3],g,mix(.42,1.,a));g*=mix(.62,1.,k);}g+=vec3(.52,.33,.16)*isik*.75;o=vec4(g+ns,1.);}');
      function gvao(F, buf) { var v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(F), gl.STATIC_DRAW); [0, 1].forEach(function (i) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); }); gl.bindBuffer(gl.ARRAY_BUFFER, buf); [[2, 3, 0], [3, 3, 12], [4, 4, 24]].forEach(function (z) { gl.enableVertexAttribArray(z[0]); gl.vertexAttribPointer(z[0], z[1], gl.FLOAT, false, 40, z[2]); gl.vertexAttribDivisor(z[0], 1); }); return v; }
      bm = gl.createBuffer(); bi = gl.createBuffer(); vb = gvao(kutu([], -.5, .5, -.5, .5), bm); vi = gvao(kutu(kutu(kutu([], .37, .5, -.5, .5), -.5, -.37, -.5, .5), -.37, .37, -.07, .07), bi);
      vk = gl.createVertexArray(); gl.bindVertexArray(vk); bk = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bk);
      [[0, 3, 0], [1, 3, 12], [2, 3, 24], [3, 2, 36]].forEach(function (z) { gl.enableVertexAttribArray(z[0]); gl.vertexAttribPointer(z[0], z[1], gl.FLOAT, false, 44, z[2]); });
      vq = gl.createVertexArray(); gl.bindVertexArray(vq); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null); st = doku(gl.DEPTH_COMPONENT24, SM, SM, true); sf = gl.createFramebuffer(); hedef(sf, st); df = gl.createFramebuffer(); dw = dh = 0; key = '';
      [P1, P2, P3].forEach(function (p) { gl.useProgram(p.p); gl.uniform3fv(p.u.Z, ZR); gl.uniform3fv(p.u.L, L); gl.uniform1i(p.u.S, 0); gl.uniform1i(p.u.D, 1); if (p.u.R) gl.uniform3fv(p.u.R, new Float32Array(RENK)); });
    }
    function yukle(M, K) {
      sM = M; sK = K; var A = [], B = [], i, j, R = .6; top = .3; gX = .1; key = '';
      for (i = 0; i < M.length; i += 10) { var h = (M[i + 8] === 0 || M[i + 8] >> 5 === 5) && M[i + 6] >= .014 && M[i + 7] >= .014, D = h ? B : A; for (j = 0; j < 10; j++) D.push(M[i + j]); [0, 3].forEach(function (q) { R = Math.max(R, Math.hypot(M[i + q], M[i + q + 2])); top = Math.max(top, M[i + q + 1]); }); }
      for (i = 0; i < K.length; i += 11) { gX = Math.max(gX, Math.abs(K[i + 6])); R = Math.max(R, Math.hypot(K[i], K[i + 2])); top = Math.max(top, K[i + 1]); }
      gR = Math.hypot(Math.min(R, 2.6), top * .5) * 1.06; isikY();
      nb = A.length / 10; ni = B.length / 10; nk = K.length / 11; if (!ok) return; [[bm, A], [bi, B], [bk, K]].forEach(function (q) { gl.bindBuffer(gl.ARRAY_BUFFER, q[0]); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(q[1]), gl.STATIC_DRAW); });
    }
    init();
    cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); ok = false; });
    cv.addEventListener('webglcontextrestored', function () { ok = true; init(); yukle(sM, sK); });
    /* c: T çubuk, C panel ilerlemesi; yaw, pit, dist; off sağa kayma, up hedef yüksekliği */
    function ciz(now, c) {
      if (!ok || !LV) return;
      var gap = now - old; old = now; if (gap > 26 && gap < 400) { if (++slow > 14 && qual > .75) { qual = qual > 1.25 ? 1.25 : qual > 1 ? 1 : .75; slow = 0; } } else if (slow) slow--;
      var w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
      var dp = c.dp || Math.min(Math.max(devicePixelRatio || 1, 1.3), w < 700 && qual > 1 ? Math.min(2, qual + .3) : qual), W = Math.round(w * dp), H = Math.round(h * dp);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      var n0 = c.E ? .02 : .1;
      if (dw !== w || dh !== h) { dw = w; dh = h; if (dt) gl.deleteTexture(dt); gl.activeTexture(gl.TEXTURE1); dt = doku(gl.DEPTH_COMPONENT24, w, h, false); hedef(df, dt); }
      var as = w / h, E = [Math.sin(c.yaw) * Math.cos(c.pit) * c.dist, Math.sin(c.pit) * c.dist + .1, Math.cos(c.yaw) * Math.cos(c.pit) * c.dist];
      var he = [0, c.up, 0]; if (c.E) { E = c.E; he = c.H; }
      var gc = c.gece || 0, si = 0; if ((c.saat == null ? null : c.saat) !== sH) { sH = c.saat == null ? null : c.saat; yon(); } if (sH != null) si = 1 - ss(.2, .72, L[1]); for (var zi = 0; zi < 21; zi++) { var zg = ZR[zi] + (SIC[zi] - ZR[zi]) * si; ZN[zi] = zg + (GECE[zi] - zg) * gc; } var ic = c.ic || [0, 0, 0, 0], ks = c.kes == null || c.kes >= 1 ? 99 : (gX + .06) * (c.kes * 2 - 1); [D1, D3].forEach(function (p) { gl.useProgram(p.p); gl.uniform1f(p.u.KX, ks); });
      [P1, P2, P3].forEach(function (p) { gl.useProgram(p.p); gl.uniform3fv(p.u.Z, ZN); gl.uniform1f(p.u.GC, gc); if (p.u.KX) gl.uniform1f(p.u.KX, ks); gl.uniform1f(p.u.NR, n0); gl.uniform4f(p.u.IC, ic[0], ic[1], ic[2], ic[3]); });
      var f = nrm([he[0] - E[0], he[1] - E[1], he[2] - E[2]]), r = nrm(crs(f, [0, 1, 0])), u = crs(r, f), fo = 1 / Math.tan(c.aci || .34), n = c.E ? .02 : .1, fa = 50;
      var V = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -(r[0] * E[0] + r[1] * E[1] + r[2] * E[2]), -(u[0] * E[0] + u[1] * E[1] + u[2] * E[2]), f[0] * E[0] + f[1] * E[1] + f[2] * E[2], 1]);
      var P = new Float32Array([fo / as, 0, 0, 0, 0, fo, 0, 0, -(c.off || 0), 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]), VP = son = mul(P, V), hz = clamp(.5 - .5 * fo * Math.tan(Math.asin(f[1]))) * .98;
      var qn = qual > 1.25 ? 12 : qual > 1 ? 9 : qual > .75 ? 7 : 5;
      function pass(A, B, M) {
        gl.useProgram(A.p); gl.uniformMatrix4fv(A.u.V, false, M); if (A.u.Q) gl.uniform1i(A.u.Q, qn); gl.uniform1f(A.u.T, c.T); gl.uniform1f(A.u.C, c.C); if (A.u.E) gl.uniform3fv(A.u.E, E); if (A.u.VP) gl.uniformMatrix4fv(A.u.VP, false, VP); if (A.u.LV) gl.uniformMatrix4fv(A.u.LV, false, LV);
        if (nb) { gl.bindVertexArray(vb); gl.drawArraysInstanced(gl.TRIANGLES, 0, 36, nb); } if (ni) { gl.bindVertexArray(vi); gl.drawArraysInstanced(gl.TRIANGLES, 0, 108, ni); }
        if (c.C > 0 && nk) { gl.useProgram(B.p); if (B.u.Q) gl.uniform1i(B.u.Q, qn); gl.bindVertexArray(vk); gl.uniformMatrix4fv(B.u.V, false, M); gl.uniform1f(B.u.T, c.C); if (B.u.E) gl.uniform3fv(B.u.E, E); if (B.u.VP) gl.uniformMatrix4fv(B.u.VP, false, VP); if (B.u.LV) gl.uniformMatrix4fv(B.u.LV, false, LV); gl.drawArrays(gl.TRIANGLES, 0, nk); }
      }
      gl.enable(gl.DEPTH_TEST); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, null); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, null);
      var ky = Math.min(c.T, 1.3).toFixed(3) + '|' + Math.min(c.C, 1.3).toFixed(3) + '|' + ks.toFixed(3); if (ky !== key) { key = ky; gl.bindFramebuffer(gl.FRAMEBUFFER, sf); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); pass(D1, D3, LV); gl.disable(gl.POLYGON_OFFSET_FILL); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, df); gl.viewport(0, 0, w, h); gl.clear(gl.DEPTH_BUFFER_BIT); pass(D1, D3, VP);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, st); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, dt);
      /* önce derinlik: görünmeyen yüzey boyanmaz */
      gl.clear(gl.DEPTH_BUFFER_BIT); gl.colorMask(false, false, false, false); pass(D1, D3, VP); gl.colorMask(true, true, true, true); gl.depthFunc(gl.LEQUAL); gl.depthMask(false); pass(P1, P3, VP);
      gl.useProgram(P2.p); gl.uniform1i(P2.u.Q, qn); gl.bindVertexArray(vq); gl.uniformMatrix4fv(P2.u.V, false, VP); gl.uniformMatrix4fv(P2.u.VP, false, VP); gl.uniformMatrix4fv(P2.u.LV, false, LV); gl.uniform1f(P2.u.hz, hz);
      gl.uniform1f(P2.u.H, 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1, 2); gl.uniform1f(P2.u.H, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.depthFunc(gl.LESS);
    }
    return { ciz: ciz, yukle: yukle, izd: function (p) { if (!son) return null; var q = [0, 1, 3].map(function (r) { return son[r] * p[0] + son[4 + r] * p[1] + son[8 + r] * p[2] + son[12 + r]; }); return q[2] > 0 ? [(q[0] / q[2] * .5 + .5) * cv.clientWidth, (.5 - q[1] / q[2] * .5) * cv.clientHeight] : null; } };
  }

  /* Bir tuvalde model gösterir: kurar, söker, değiştirir; sürükleyince döner.
     o: ortam, yer(as) -> {off,uz,up}, don (kendiliğinden dönüş), hiz */
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sahne(cv, o) {
    o = o || {}; var G = motor(cv, o.ortam); if (!G) { (cv.parentNode || cv).classList.add('yok3b'); return null; }
    var m = null, el = null, sira = null, t = 0, son = 0, raf = 0, seen = true, dy = 0, dp = 0, hz = 0, tut = null, sok = 0, dur = false, hiz = o.hiz || 1, kv = 1, kc = 1, kd = null, gv = 0, gc = 0, elle = 0, iv = 0, ik = 0, ud = 0, sa = null, kes = 1, yr = [0, 0], px = 0, pz = 0;
    /* kaplamalı / kaplamasız düğmesi */
    function dugme() { if (!o.kapla) return; if (!kd) { kd = document.createElement('div'); kd.className = 'kapl'; kd.setAttribute('role', 'group'); var t = window.CLK_T || function (x) { return x; }; kd.innerHTML = '<button type="button" data-k="1">' + t('Kaplamalı gör') + '</button><button type="button" data-k="0">' + t('Kaplamasız gör') + '</button>'; cv.insertAdjacentElement('afterend', kd); kd.onclick = function (e) { var b = e.target.closest('button'); if (b) kapla(+b.dataset.k); }; } kd.hidden = !m.kap; [].forEach.call(kd.children, function (b) { b.setAttribute('aria-pressed', +b.dataset.k === kv); }); }
    function kapla(v) { kv = v; elle = 1; if (calm) kc = v; if (v && t < 4.6) t = Math.max(t, 1.5); if (o.degisti) o.degisti(v); dugme(); go(); }
    function koy(x) { m = x; if (!elle) kv = kc = x.ilk === 0 ? 0 : 1; dugme(); G.yukle(x.M, x.K); t = calm ? 99 : 0; dy = o.sabitYaw ? dy : 0; dp = 0; }
    /* içeri giriş: dış kameradan içerideki göz hizasına */
    function ic(q) { if (!ik || !m.ic) return q; var u = ss(0, 1, ik), a = q.yaw - .1, E = [Math.sin(q.yaw) * Math.cos(q.pit) * q.dist, Math.sin(q.pit) * q.dist + .1, Math.cos(q.yaw) * Math.cos(q.pit) * q.dist], b = [m.goz[0] + px, m.goz[1], m.goz[2] + pz], y = Math.PI * 1.5 + dy * 1.2, I = [b[0], b[1], b[2]], J = [b[0] + Math.sin(y), b[1] + .12 - dp * 1.4, b[2] + Math.cos(y)], v = ss(.35, 1, ik); q.E = E.map(function (x, j) { return x + (I[j] - x) * u; }); q.H = [0, q.up, 0].map(function (x, j) { return x + (J[j] - x) * v; }); q.aci = .34 + .2 * v; q.off *= 1 - u; return q; }
    function tick(now) {
      raf = 0; var dt = Math.min(.1, (now - (son || now)) / 1000); son = now; if (!m) return;
      if (sira) { sok += dt * 2.6 * hiz; if (sok >= 1 || calm) { sok = 0; koy(sira); sira = null; } } else t += dt * hiz;
      if (gc !== gv) { gc += (gv > gc ? 1 : -1) * dt / 1.1; if (Math.abs(gc - gv) < .03 || calm) gc = gv; } if (ik !== iv) { ik += (iv > ik ? 1 : -1) * dt / 1.8; if (Math.abs(ik - iv) < .02 || calm) ik = iv; }
      if (o.surucu) { G.ciz(now, el = o.surucu(cv.clientWidth / cv.clientHeight, m)); if (o.her) o.her(G.izd); if (o.surucuDevam && o.surucuDevam() && seen) go(); return; }
      if (ik && (yr[0] || yr[1]) && m.ic) { dy -= yr[1] * dt * 1.1; var ya = Math.PI * 1.5 + dy * 1.2, yh = yr[0] * dt * m.goz[1] * 3.2, sx = m.ic[0] - .07, sz = m.ic[1] - .07; px = Math.max(-sx, Math.min(sx, m.goz[0] + px + Math.sin(ya) * yh)) - m.goz[0]; pz = Math.max(-sz, Math.min(sz, m.goz[2] + pz + Math.cos(ya) * yh)) - m.goz[2]; if (m.sut) { var az = m.goz[2] + pz, sut = m.sut, kx = Math.round((m.goz[0] + px + m.ic[0]) / sut) * sut - m.ic[0]; if (Math.abs(az) < .05 && Math.abs(m.goz[0] + px - kx) < .05) pz = (az < 0 ? -.05 : .05) - m.goz[2]; } }
      if (kc !== kv) { kc += (kv > kc ? 1 : -1) * dt / 1.7; if (Math.abs(kc - kv) < .02) kc = kv; }
      if (!tut) { dy += hz; hz *= .94; if (Math.abs(hz) < .0002) hz = 0; if (!calm && !dur) dy += dt * (o.don || 0); }
      var as = cv.clientWidth / cv.clientHeight, y = (o.yer || function () { return {}; })(as), c = m.cam, g = calm ? 0 : 1 - ss(0, 1, t / 4.6), dar = as < 1.35 ? 1 + (1.35 - as) * (m.dar || .62) : 1;
      var a = Math.min(1, t / 3.8) * 1.24, b = clamp((t - 1.5) / 3) * 1.12; if (sira) { a = Math.min(a, (1 - sok) * 1.05); b = Math.min(b, (1 - sok * 1.6)); } b = Math.min(b, kc * 1.14);
      ud = ud && !calm && o.yumusak ? ud + (c[2] - ud) * Math.min(1, dt * 6) : c[2];
      G.ciz(now, el = ic({ T: a, C: b, yaw: c[0] + dy + (calm || o.don ? 0 : Math.sin(t * .22) * .13) - g * .4, pit: clamp((c[1] + dp + g * .05) / 1.4) * 1.4, dist: ud * dar * (y.uz || 1) + g * .5, up: c[3] + (y.up || 0) * c[2], off: y.off || 0, dp: o.dp, gece: gc, ic: m.ic, saat: sa, kes: kes })); if (o.her) o.her(G.izd);
      if (seen && !document.hidden && (!calm || tut || hz || kc !== kv || gc !== gv || ik !== iv || yr[0] || yr[1])) go();
    }
    function go() { if (!raf) raf = requestAnimationFrame(tick); }
    if (o.surukle !== false) {
      cv.style.touchAction = 'pan-y'; cv.style.cursor = 'grab';
      cv.addEventListener('pointerdown', function (e) { if (e.button) return; tut = [e.clientX, e.clientY]; hz = 0; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing'; });
      cv.addEventListener('pointermove', function (e) { if (!tut) return; var x = e.clientX - tut[0]; hz = -x * .006; dy += hz; if (e.pointerType === 'mouse') dp = Math.max(-.12, Math.min(.5, dp + (e.clientY - tut[1]) * .004)); tut = [e.clientX, e.clientY]; go(); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { cv.addEventListener(n, function () { tut = null; cv.style.cursor = 'grab'; }); });
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; son = 0; go(); }).observe(cv);
    addEventListener('resize', go); document.addEventListener('visibilitychange', function () { son = 0; go(); });
    return {
      kapla: kapla, gece: function (v) { gv = v ? 1 : 0; go(); }, iceri: function (v) { iv = v ? 1 : 0; dy = 0; dp = 0; px = pz = 0; yr = [0, 0]; go(); }, kesit: function (v) { kes = v; if (v < 1 && !kv) kapla(1); go(); }, saat: function (h) { sa = h; gv = gc = Math.max(ss(17.6, 19.6, h), 1 - ss(5.4, 6.6, h)); go(); }, yuru: function (i, d) { yr = [i, d]; son = 0; go(); }, guncelle: function (x) { m = x; px = pz = 0; dugme(); G.yukle(x.M, x.K); go(); }, yenile: go, goster: function (x, hemen) { if (!m || hemen) { sira = null; sok = 0; koy(x); } else sira = x; son = 0; go(); },
      foto: function (c2) { c2.width = cv.width; c2.height = cv.height; if (m && el) { G.ciz(performance.now(), el); c2.getContext('2d').drawImage(cv, 0, 0); } }, cevir: function (y) { dy = y; go(); }, aci: function () { return dy; }, durdur: function (v) { dur = v; go(); }, kare: function (x, ek) { m = x; G.yukle(x.M, x.K); var c = x.cam, y = (o.yer || function () { return {}; })(1); var kp = { T: 9, C: o.ciplak || x.ilk === 0 ? 0 : 9, yaw: c[0], pit: c[1], dist: c[2] * (y.uz || 1), up: c[3] + (y.up || 0) * c[2], off: 0, dp: o.dp || 1, ic: x.ic }; for (var kk in ek || {}) kp[kk] = ek[kk]; G.ciz(0, kp); }
    };
  }
  return { clamp: clamp, ss: ss, bar: bar, quad: quad, motor: motor, sahne: sahne, sakin: calm, renk: RENK };
})();

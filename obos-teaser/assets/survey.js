"use strict";(()=>{var Y1={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Z1={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},r0=0,Ra=1,a0=2;var Ti=1,o0=2,Bn=3,E1=0,Le=1,je=2,p1=0,on=1,Ei=2,Pa=3,Ia=4,l0=5;var z1=100,c0=101,h0=102,u0=103,d0=104,f0=200,p0=201,m0=202,g0=203,fs=204,ps=205,_0=206,x0=207,v0=208,y0=209,M0=210,S0=211,b0=212,T0=213,E0=214,ms=0,gs=1,_s=2,ln=3,xs=4,vs=5,ys=6,Ms=7,Da=0,A0=1,w0=2,r1=0,La=1,Na=2,Ua=3,Fa=4,Oa=5,Ba=6,za=7;var ka=300,J1=301,un=302,Ks=303,$s=304,Ai=306,Ss=1e3,u1=1001,bs=1002,Se=1003,C0=1004;var wi=1005;var Te=1006,js=1007;var K1=1008;var Ze=1009,Va=1010,Ga=1011,zn=1012,Qs=1013,a1=1014,o1=1015,m1=1016,tr=1017,er=1018,kn=1020,Ha=35902,Wa=35899,Xa=1021,qa=1022,Qe=1023,f1=1026,$1=1027,Ya=1028,nr=1029,j1=1030,ir=1031;var sr=1033,Ci=33776,Ri=33777,Pi=33778,Ii=33779,rr=35840,ar=35841,or=35842,lr=35843,cr=36196,hr=37492,ur=37496,dr=37488,fr=37489,Di=37490,pr=37491,mr=37808,gr=37809,_r=37810,xr=37811,vr=37812,yr=37813,Mr=37814,Sr=37815,br=37816,Tr=37817,Er=37818,Ar=37819,wr=37820,Cr=37821,Rr=36492,Pr=36494,Ir=36495,Dr=36283,Lr=36284,Li=36285,Nr=36286;var ti=2300,Ts=2301,ds=2302,_a=2303,xa=2400,va=2401,ya=2402;var R0=3200;var Za=0,P0=1,C1="",He="srgb",ei="srgb-linear",ni="linear",Zt="srgb";var an=7680;var Ma=519,I0=512,D0=513,L0=514,Ur=515,N0=516,U0=517,Fr=518,F0=519,Sa=35044;var Ja="300 es",i1=2e3,ii=2001;function B2(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function z2(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function si(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function O0(){let i=si("canvas");return i.style.display="block",i}var Io={},Pn=null;function Ka(...i){let t="THREE."+i.shift();Pn?Pn("log",t,...i):console.log(t,...i)}function B0(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Tt(...i){i=B0(i);let t="THREE."+i.shift();if(Pn)Pn("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function At(...i){i=B0(i);let t="THREE."+i.shift();if(Pn)Pn("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Es(...i){let t=i.join(" ");t in Io||(Io[t]=!0,Tt(...i))}function z0(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var k0={[ms]:gs,[_s]:ys,[xs]:Ms,[ln]:vs,[gs]:ms,[ys]:_s,[Ms]:xs,[vs]:ln},s1=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},we=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Do=1234567,jn=Math.PI/180,In=180/Math.PI;function Vn(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(we[i&255]+we[i>>8&255]+we[i>>16&255]+we[i>>24&255]+"-"+we[t&255]+we[t>>8&255]+"-"+we[t>>16&15|64]+we[t>>24&255]+"-"+we[e&63|128]+we[e>>8&255]+"-"+we[e>>16&255]+we[e>>24&255]+we[n&255]+we[n>>8&255]+we[n>>16&255]+we[n>>24&255]).toLowerCase()}function Bt(i,t,e){return Math.max(t,Math.min(e,i))}function $a(i,t){return(i%t+t)%t}function k2(i,t,e,n,s){return n+(i-t)*(s-n)/(e-t)}function V2(i,t,e){return i!==t?(e-i)/(t-i):0}function Qn(i,t,e){return(1-e)*i+e*t}function G2(i,t,e,n){return Qn(i,t,1-Math.exp(-e*n))}function H2(i,t=1){return t-Math.abs($a(i,t*2)-t)}function W2(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*(3-2*i))}function X2(i,t,e){return i<=t?0:i>=e?1:(i=(i-t)/(e-t),i*i*i*(i*(i*6-15)+10))}function q2(i,t){return i+Math.floor(Math.random()*(t-i+1))}function Y2(i,t){return i+Math.random()*(t-i)}function Z2(i){return i*(.5-Math.random())}function J2(i){i!==void 0&&(Do=i);let t=Do+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function K2(i){return i*jn}function $2(i){return i*In}function j2(i){return(i&i-1)===0&&i!==0}function Q2(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function t3(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function e3(i,t,e,n,s){let r=Math.cos,a=Math.sin,o=r(e/2),l=a(e/2),c=r((t+n)/2),u=a((t+n)/2),f=r((t-n)/2),h=a((t-n)/2),m=r((n-t)/2),_=a((n-t)/2);switch(s){case"XYX":i.set(o*u,l*f,l*h,o*c);break;case"YZY":i.set(l*h,o*u,l*f,o*c);break;case"ZXZ":i.set(l*f,l*h,o*u,o*c);break;case"XZX":i.set(o*u,l*_,l*m,o*c);break;case"YXY":i.set(l*m,o*u,l*_,o*c);break;case"ZYZ":i.set(l*_,l*m,o*u,o*c);break;default:Tt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Cn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Ie(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var ja={DEG2RAD:jn,RAD2DEG:In,generateUUID:Vn,clamp:Bt,euclideanModulo:$a,mapLinear:k2,inverseLerp:V2,lerp:Qn,damp:G2,pingpong:H2,smoothstep:W2,smootherstep:X2,randInt:q2,randFloat:Y2,randFloatSpread:Z2,seededRandom:J2,degToRad:K2,radToDeg:$2,isPowerOfTwo:j2,ceilPowerOfTwo:Q2,floorPowerOfTwo:t3,setQuaternionFromProperEuler:e3,normalize:Ie,denormalize:Cn},It=class i{static{i.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Bt(this.x,t.x,e.x),this.y=Bt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Bt(this.x,t,e),this.y=Bt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Bt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Bt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Xe=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],u=n[s+2],f=n[s+3],h=r[a+0],m=r[a+1],_=r[a+2],y=r[a+3];if(f!==y||l!==h||c!==m||u!==_){let p=l*h+c*m+u*_+f*y;p<0&&(h=-h,m=-m,_=-_,y=-y,p=-p);let d=1-o;if(p<.9995){let M=Math.acos(p),b=Math.sin(M);d=Math.sin(d*M)/b,o=Math.sin(o*M)/b,l=l*d+h*o,c=c*d+m*o,u=u*d+_*o,f=f*d+y*o}else{l=l*d+h*o,c=c*d+m*o,u=u*d+_*o,f=f*d+y*o;let M=1/Math.sqrt(l*l+c*c+u*u+f*f);l*=M,c*=M,u*=M,f*=M}}t[e]=l,t[e+1]=c,t[e+2]=u,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],u=n[s+3],f=r[a],h=r[a+1],m=r[a+2],_=r[a+3];return t[e]=o*_+u*f+l*m-c*h,t[e+1]=l*_+u*h+c*f-o*m,t[e+2]=c*_+u*m+o*h-l*f,t[e+3]=u*_-o*f-l*h-c*m,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),u=o(s/2),f=o(r/2),h=l(n/2),m=l(s/2),_=l(r/2);switch(a){case"XYZ":this._x=h*u*f+c*m*_,this._y=c*m*f-h*u*_,this._z=c*u*_+h*m*f,this._w=c*u*f-h*m*_;break;case"YXZ":this._x=h*u*f+c*m*_,this._y=c*m*f-h*u*_,this._z=c*u*_-h*m*f,this._w=c*u*f+h*m*_;break;case"ZXY":this._x=h*u*f-c*m*_,this._y=c*m*f+h*u*_,this._z=c*u*_+h*m*f,this._w=c*u*f-h*m*_;break;case"ZYX":this._x=h*u*f-c*m*_,this._y=c*m*f+h*u*_,this._z=c*u*_-h*m*f,this._w=c*u*f+h*m*_;break;case"YZX":this._x=h*u*f+c*m*_,this._y=c*m*f+h*u*_,this._z=c*u*_-h*m*f,this._w=c*u*f-h*m*_;break;case"XZY":this._x=h*u*f-c*m*_,this._y=c*m*f-h*u*_,this._z=c*u*_+h*m*f,this._w=c*u*f+h*m*_;break;default:Tt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],u=e[6],f=e[10],h=n+o+f;if(h>0){let m=.5/Math.sqrt(h+1);this._w=.25/m,this._x=(u-l)*m,this._y=(r-c)*m,this._z=(a-s)*m}else if(n>o&&n>f){let m=2*Math.sqrt(1+n-o-f);this._w=(u-l)/m,this._x=.25*m,this._y=(s+a)/m,this._z=(r+c)/m}else if(o>f){let m=2*Math.sqrt(1+o-n-f);this._w=(r-c)/m,this._x=(s+a)/m,this._y=.25*m,this._z=(l+u)/m}else{let m=2*Math.sqrt(1+f-n-o);this._w=(a-s)/m,this._x=(r+c)/m,this._y=(l+u)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Bt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,u=e._w;return this._x=n*u+a*o+s*c-r*l,this._y=s*u+a*l+r*o-n*c,this._z=r*u+a*c+n*l-s*o,this._w=a*u-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),u=Math.sin(c);l=Math.sin(l*c)/u,e=Math.sin(e*c)/u,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},N=class i{static{i.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Lo.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Lo.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),u=2*(o*e-r*s),f=2*(r*n-a*e);return this.x=e+l*c+a*f-o*u,this.y=n+l*u+o*c-r*f,this.z=s+l*f+r*u-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Bt(this.x,t.x,e.x),this.y=Bt(this.y,t.y,e.y),this.z=Bt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Bt(this.x,t,e),this.y=Bt(this.y,t,e),this.z=Bt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Bt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Jr.copy(this).projectOnVector(t),this.sub(Jr)}reflect(t){return this.sub(Jr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(Bt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Jr=new N,Lo=new Xe,Rt=class i{static{i.prototype.isMatrix3=!0}constructor(t,e,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let u=this.elements;return u[0]=t,u[1]=s,u[2]=o,u[3]=e,u[4]=r,u[5]=l,u[6]=n,u[7]=a,u[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],u=n[4],f=n[7],h=n[2],m=n[5],_=n[8],y=s[0],p=s[3],d=s[6],M=s[1],b=s[4],T=s[7],R=s[2],E=s[5],I=s[8];return r[0]=a*y+o*M+l*R,r[3]=a*p+o*b+l*E,r[6]=a*d+o*T+l*I,r[1]=c*y+u*M+f*R,r[4]=c*p+u*b+f*E,r[7]=c*d+u*T+f*I,r[2]=h*y+m*M+_*R,r[5]=h*p+m*b+_*E,r[8]=h*d+m*T+_*I,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8];return e*a*u-e*o*c-n*r*u+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8],f=u*a-o*c,h=o*l-u*r,m=c*r-a*l,_=e*f+n*h+s*m;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/_;return t[0]=f*y,t[1]=(s*c-u*n)*y,t[2]=(o*n-s*a)*y,t[3]=h*y,t[4]=(u*e-s*l)*y,t[5]=(s*r-o*e)*y,t[6]=m*y,t[7]=(n*l-c*e)*y,t[8]=(a*e-n*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Kr.makeScale(t,e)),this}rotate(t){return this.premultiply(Kr.makeRotation(-t)),this}translate(t,e){return this.premultiply(Kr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Kr=new Rt,No=new Rt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Uo=new Rt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function n3(){let i={enabled:!0,workingColorSpace:ei,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Zt&&(s.r=T1(s.r),s.g=T1(s.g),s.b=T1(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Zt&&(s.r=Rn(s.r),s.g=Rn(s.g),s.b=Rn(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===C1?ni:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[a].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return Es("ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return Es("ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ei]:{primaries:t,whitePoint:n,transfer:ni,toXYZ:No,fromXYZ:Uo,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:He},outputColorSpaceConfig:{drawingBufferColorSpace:He}},[He]:{primaries:t,whitePoint:n,transfer:Zt,toXYZ:No,fromXYZ:Uo,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:He}}}),i}var Gt=n3();function T1(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Rn(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var gn,As=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{gn===void 0&&(gn=si("canvas")),gn.width=t.width,gn.height=t.height;let s=gn.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=gn}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=si("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=T1(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(T1(e[n]/255)*255):e[n]=T1(e[n]);return{data:e,width:t.width,height:t.height}}else return Tt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},i3=0,Dn=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:i3++}),this.uuid=Vn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width,e.height,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push($r(s[a].image)):r.push($r(s[a]))}else r=$r(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function $r(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?As.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Tt("Texture: Unable to serialize Texture."),{})}var s3=0,jr=new N,Ne=class i extends s1{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=u1,s=u1,r=Te,a=K1,o=Qe,l=Ze,c=i.DEFAULT_ANISOTROPY,u=C1){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:s3++}),this.uuid=Vn(),this.name="",this.source=new Dn(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new It(0,0),this.repeat=new It(1,1),this.center=new It(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Rt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.normalized=!1}get width(){return this.source.getSize(jr).x}get height(){return this.source.getSize(jr).y}get depth(){return this.source.getSize(jr).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){Tt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Tt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==ka)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Ss:t.x=t.x-Math.floor(t.x);break;case u1:t.x=t.x<0?0:1;break;case bs:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Ss:t.y=t.y-Math.floor(t.y);break;case u1:t.y=t.y<0?0:1;break;case bs:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ne.DEFAULT_IMAGE=null;Ne.DEFAULT_MAPPING=ka;Ne.DEFAULT_ANISOTROPY=1;var ue=class i{static{i.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],u=l[4],f=l[8],h=l[1],m=l[5],_=l[9],y=l[2],p=l[6],d=l[10];if(Math.abs(u-h)<.01&&Math.abs(f-y)<.01&&Math.abs(_-p)<.01){if(Math.abs(u+h)<.1&&Math.abs(f+y)<.1&&Math.abs(_+p)<.1&&Math.abs(c+m+d-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let b=(c+1)/2,T=(m+1)/2,R=(d+1)/2,E=(u+h)/4,I=(f+y)/4,x=(_+p)/4;return b>T&&b>R?b<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(b),s=E/n,r=I/n):T>R?T<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(T),n=E/s,r=x/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=I/r,s=x/r),this.set(n,s,r,e),this}let M=Math.sqrt((p-_)*(p-_)+(f-y)*(f-y)+(h-u)*(h-u));return Math.abs(M)<.001&&(M=1),this.x=(p-_)/M,this.y=(f-y)/M,this.z=(h-u)/M,this.w=Math.acos((c+m+d-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Bt(this.x,t.x,e.x),this.y=Bt(this.y,t.y,e.y),this.z=Bt(this.z,t.z,e.z),this.w=Bt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Bt(this.x,t,e),this.y=Bt(this.y,t,e),this.z=Bt(this.z,t,e),this.w=Bt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Bt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ws=class extends s1{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Te,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ue(0,0,t,e),this.scissorTest=!1,this.viewport=new ue(0,0,t,e),this.textures=[];let s={width:t,height:e,depth:n.depth},r=new Ne(s),a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0,this.textures[o].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(t={}){let e={minFilter:Te,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),t!==null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Dn(s)}return this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this.multiview=t.multiview,this}dispose(){this.dispatchEvent({type:"dispose"})}},qe=class extends ws{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},ri=class extends Ne{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Se,this.minFilter=Se,this.wrapR=u1,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var Cs=class extends Ne{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Se,this.minFilter=Se,this.wrapR=u1,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var he=class i{static{i.prototype.isMatrix4=!0}constructor(t,e,n,s,r,a,o,l,c,u,f,h,m,_,y,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,u,f,h,m,_,y,p)}set(t,e,n,s,r,a,o,l,c,u,f,h,m,_,y,p){let d=this.elements;return d[0]=t,d[4]=e,d[8]=n,d[12]=s,d[1]=r,d[5]=a,d[9]=o,d[13]=l,d[2]=c,d[6]=u,d[10]=f,d[14]=h,d[3]=m,d[7]=_,d[11]=y,d[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinant()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinant()===0)return this.identity();let e=this.elements,n=t.elements,s=1/_n.setFromMatrixColumn(t,0).length(),r=1/_n.setFromMatrixColumn(t,1).length(),a=1/_n.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),u=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let h=a*u,m=a*f,_=o*u,y=o*f;e[0]=l*u,e[4]=-l*f,e[8]=c,e[1]=m+_*c,e[5]=h-y*c,e[9]=-o*l,e[2]=y-h*c,e[6]=_+m*c,e[10]=a*l}else if(t.order==="YXZ"){let h=l*u,m=l*f,_=c*u,y=c*f;e[0]=h+y*o,e[4]=_*o-m,e[8]=a*c,e[1]=a*f,e[5]=a*u,e[9]=-o,e[2]=m*o-_,e[6]=y+h*o,e[10]=a*l}else if(t.order==="ZXY"){let h=l*u,m=l*f,_=c*u,y=c*f;e[0]=h-y*o,e[4]=-a*f,e[8]=_+m*o,e[1]=m+_*o,e[5]=a*u,e[9]=y-h*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let h=a*u,m=a*f,_=o*u,y=o*f;e[0]=l*u,e[4]=_*c-m,e[8]=h*c+y,e[1]=l*f,e[5]=y*c+h,e[9]=m*c-_,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let h=a*l,m=a*c,_=o*l,y=o*c;e[0]=l*u,e[4]=y-h*f,e[8]=_*f+m,e[1]=f,e[5]=a*u,e[9]=-o*u,e[2]=-c*u,e[6]=m*f+_,e[10]=h-y*f}else if(t.order==="XZY"){let h=a*l,m=a*c,_=o*l,y=o*c;e[0]=l*u,e[4]=-f,e[8]=c*u,e[1]=h*f+y,e[5]=a*u,e[9]=m*f-_,e[2]=_*f-m,e[6]=o*u,e[10]=y*f+h}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(r3,t,a3)}lookAt(t,e,n){let s=this.elements;return Ve.subVectors(t,e),Ve.lengthSq()===0&&(Ve.z=1),Ve.normalize(),D1.crossVectors(n,Ve),D1.lengthSq()===0&&(Math.abs(n.z)===1?Ve.x+=1e-4:Ve.z+=1e-4,Ve.normalize(),D1.crossVectors(n,Ve)),D1.normalize(),ki.crossVectors(Ve,D1),s[0]=D1.x,s[4]=ki.x,s[8]=Ve.x,s[1]=D1.y,s[5]=ki.y,s[9]=Ve.y,s[2]=D1.z,s[6]=ki.z,s[10]=Ve.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],u=n[1],f=n[5],h=n[9],m=n[13],_=n[2],y=n[6],p=n[10],d=n[14],M=n[3],b=n[7],T=n[11],R=n[15],E=s[0],I=s[4],x=s[8],A=s[12],U=s[1],w=s[5],O=s[9],H=s[13],X=s[2],D=s[6],B=s[10],V=s[14],K=s[3],Q=s[7],it=s[11],pt=s[15];return r[0]=a*E+o*U+l*X+c*K,r[4]=a*I+o*w+l*D+c*Q,r[8]=a*x+o*O+l*B+c*it,r[12]=a*A+o*H+l*V+c*pt,r[1]=u*E+f*U+h*X+m*K,r[5]=u*I+f*w+h*D+m*Q,r[9]=u*x+f*O+h*B+m*it,r[13]=u*A+f*H+h*V+m*pt,r[2]=_*E+y*U+p*X+d*K,r[6]=_*I+y*w+p*D+d*Q,r[10]=_*x+y*O+p*B+d*it,r[14]=_*A+y*H+p*V+d*pt,r[3]=M*E+b*U+T*X+R*K,r[7]=M*I+b*w+T*D+R*Q,r[11]=M*x+b*O+T*B+R*it,r[15]=M*A+b*H+T*V+R*pt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],u=t[2],f=t[6],h=t[10],m=t[14],_=t[3],y=t[7],p=t[11],d=t[15],M=l*m-c*h,b=o*m-c*f,T=o*h-l*f,R=a*m-c*u,E=a*h-l*u,I=a*f-o*u;return e*(y*M-p*b+d*T)-n*(_*M-p*R+d*E)+s*(_*b-y*R+d*I)-r*(_*T-y*E+p*I)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],u=t[8],f=t[9],h=t[10],m=t[11],_=t[12],y=t[13],p=t[14],d=t[15],M=e*o-n*a,b=e*l-s*a,T=e*c-r*a,R=n*l-s*o,E=n*c-r*o,I=s*c-r*l,x=u*y-f*_,A=u*p-h*_,U=u*d-m*_,w=f*p-h*y,O=f*d-m*y,H=h*d-m*p,X=M*H-b*O+T*w+R*U-E*A+I*x;if(X===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let D=1/X;return t[0]=(o*H-l*O+c*w)*D,t[1]=(s*O-n*H-r*w)*D,t[2]=(y*I-p*E+d*R)*D,t[3]=(h*E-f*I-m*R)*D,t[4]=(l*U-a*H-c*A)*D,t[5]=(e*H-s*U+r*A)*D,t[6]=(p*T-_*I-d*b)*D,t[7]=(u*I-h*T+m*b)*D,t[8]=(a*O-o*U+c*x)*D,t[9]=(n*U-e*O-r*x)*D,t[10]=(_*E-y*T+d*M)*D,t[11]=(f*T-u*E-m*M)*D,t[12]=(o*A-a*w-l*x)*D,t[13]=(e*w-n*A+s*x)*D,t[14]=(y*b-_*R-p*M)*D,t[15]=(u*R-f*b+h*M)*D,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,u=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,u*o+n,u*l-s*a,0,c*l-s*o,u*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,u=a+a,f=o+o,h=r*c,m=r*u,_=r*f,y=a*u,p=a*f,d=o*f,M=l*c,b=l*u,T=l*f,R=n.x,E=n.y,I=n.z;return s[0]=(1-(y+d))*R,s[1]=(m+T)*R,s[2]=(_-b)*R,s[3]=0,s[4]=(m-T)*E,s[5]=(1-(h+d))*E,s[6]=(p+M)*E,s[7]=0,s[8]=(_+b)*I,s[9]=(p-M)*I,s[10]=(1-(h+y))*I,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinant();if(r===0)return n.set(1,1,1),e.identity(),this;let a=_n.set(s[0],s[1],s[2]).length(),o=_n.set(s[4],s[5],s[6]).length(),l=_n.set(s[8],s[9],s[10]).length();r<0&&(a=-a),t1.copy(this);let c=1/a,u=1/o,f=1/l;return t1.elements[0]*=c,t1.elements[1]*=c,t1.elements[2]*=c,t1.elements[4]*=u,t1.elements[5]*=u,t1.elements[6]*=u,t1.elements[8]*=f,t1.elements[9]*=f,t1.elements[10]*=f,e.setFromRotationMatrix(t1),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,s,r,a,o=i1,l=!1){let c=this.elements,u=2*r/(e-t),f=2*r/(n-s),h=(e+t)/(e-t),m=(n+s)/(n-s),_,y;if(l)_=r/(a-r),y=a*r/(a-r);else if(o===i1)_=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===ii)_=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=f,c[9]=m,c[13]=0,c[2]=0,c[6]=0,c[10]=_,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=i1,l=!1){let c=this.elements,u=2/(e-t),f=2/(n-s),h=-(e+t)/(e-t),m=-(n+s)/(n-s),_,y;if(l)_=1/(a-r),y=a/(a-r);else if(o===i1)_=-2/(a-r),y=-(a+r)/(a-r);else if(o===ii)_=-1/(a-r),y=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=u,c[4]=0,c[8]=0,c[12]=h,c[1]=0,c[5]=f,c[9]=0,c[13]=m,c[2]=0,c[6]=0,c[10]=_,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},_n=new N,t1=new he,r3=new N(0,0,0),a3=new N(1,1,1),D1=new N,ki=new N,Ve=new N,Fo=new he,Oo=new Xe,k1=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],u=s[9],f=s[2],h=s[6],m=s[10];switch(e){case"XYZ":this._y=Math.asin(Bt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-u,m),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(h,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Bt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(Bt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,m),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Bt(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,m),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Bt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-u,c),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-Bt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(h,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-u,m),this._y=0);break;default:Tt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Fo.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Fo,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Oo.setFromEuler(this),this.setFromQuaternion(Oo,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};k1.DEFAULT_ORDER="XYZ";var ai=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},o3=0,Bo=new N,xn=new Xe,v1=new he,Vi=new N,qn=new N,l3=new N,c3=new Xe,zo=new N(1,0,0),ko=new N(0,1,0),Vo=new N(0,0,1),Go={type:"added"},h3={type:"removed"},vn={type:"childadded",child:null},Qr={type:"childremoved",child:null},Ue=class i extends s1{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:o3++}),this.uuid=Vn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new N,e=new k1,n=new Xe,s=new N(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new he},normalMatrix:{value:new Rt}}),this.matrix=new he,this.matrixWorld=new he,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ai,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return xn.setFromAxisAngle(t,e),this.quaternion.multiply(xn),this}rotateOnWorldAxis(t,e){return xn.setFromAxisAngle(t,e),this.quaternion.premultiply(xn),this}rotateX(t){return this.rotateOnAxis(zo,t)}rotateY(t){return this.rotateOnAxis(ko,t)}rotateZ(t){return this.rotateOnAxis(Vo,t)}translateOnAxis(t,e){return Bo.copy(t).applyQuaternion(this.quaternion),this.position.add(Bo.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(zo,t)}translateY(t){return this.translateOnAxis(ko,t)}translateZ(t){return this.translateOnAxis(Vo,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(v1.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Vi.copy(t):Vi.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),qn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?v1.lookAt(qn,Vi,this.up):v1.lookAt(Vi,qn,this.up),this.quaternion.setFromRotationMatrix(v1),s&&(v1.extractRotation(s.matrixWorld),xn.setFromRotationMatrix(v1),this.quaternion.premultiply(xn.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(At("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Go),vn.child=t,this.dispatchEvent(vn),vn.child=null):At("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(h3),Qr.child=t,this.dispatchEvent(Qr),Qr.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),v1.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),v1.multiply(t.parent.matrixWorld)),t.applyMatrix4(v1),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Go),vn.child=t,this.dispatchEvent(vn),vn.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qn,t,l3),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qn,c3,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),this.static!==!1&&(s.static=this.static),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,u=l.length;c<u;c++){let f=l[c];r(t.shapes,f)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),u=a(t.images),f=a(t.shapes),h=a(t.skeletons),m=a(t.animations),_=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),u.length>0&&(n.images=u),f.length>0&&(n.shapes=f),h.length>0&&(n.skeletons=h),m.length>0&&(n.animations=m),_.length>0&&(n.nodes=_)}return n.object=s,n;function a(o){let l=[];for(let c in o){let u=o[c];delete u.metadata,l.push(u)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Ue.DEFAULT_UP=new N(0,1,0);Ue.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ue.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var d1=class extends Ue{constructor(){super(),this.isGroup=!0,this.type="Group"}},u3={type:"move"},Ln=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new d1,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new d1,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new N,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new N),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new d1,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new N,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new N,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let y of t.hand.values()){let p=e.getJointPose(y,n),d=this._getHandJoint(c,y);p!==null&&(d.matrix.fromArray(p.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=p.radius),d.visible=p!==null}let u=c.joints["index-finger-tip"],f=c.joints["thumb-tip"],h=u.position.distanceTo(f.position),m=.02,_=.005;c.inputState.pinching&&h>m+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&h<=m-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(u3)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new d1;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},V0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},L1={h:0,s:0,l:0},Gi={h:0,s:0,l:0};function ta(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Xt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=He){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Gt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=Gt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Gt.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=Gt.workingColorSpace){if(t=$a(t,1),e=Bt(e,0,1),n=Bt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=ta(a,r,t+1/3),this.g=ta(a,r,t),this.b=ta(a,r,t-1/3)}return Gt.colorSpaceToWorking(this,s),this}setStyle(t,e=He){function n(r){r!==void 0&&parseFloat(r)<1&&Tt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Tt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);Tt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=He){let n=V0[t.toLowerCase()];return n!==void 0?this.setHex(n,e):Tt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=T1(t.r),this.g=T1(t.g),this.b=T1(t.b),this}copyLinearToSRGB(t){return this.r=Rn(t.r),this.g=Rn(t.g),this.b=Rn(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=He){return Gt.workingToColorSpace(Ce.copy(this),t),Math.round(Bt(Ce.r*255,0,255))*65536+Math.round(Bt(Ce.g*255,0,255))*256+Math.round(Bt(Ce.b*255,0,255))}getHexString(t=He){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Gt.workingColorSpace){Gt.workingToColorSpace(Ce.copy(this),e);let n=Ce.r,s=Ce.g,r=Ce.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,u=(o+a)/2;if(o===a)l=0,c=0;else{let f=a-o;switch(c=u<=.5?f/(a+o):f/(2-a-o),a){case n:l=(s-r)/f+(s<r?6:0);break;case s:l=(r-n)/f+2;break;case r:l=(n-s)/f+4;break}l/=6}return t.h=l,t.s=c,t.l=u,t}getRGB(t,e=Gt.workingColorSpace){return Gt.workingToColorSpace(Ce.copy(this),e),t.r=Ce.r,t.g=Ce.g,t.b=Ce.b,t}getStyle(t=He){Gt.workingToColorSpace(Ce.copy(this),t);let e=Ce.r,n=Ce.g,s=Ce.b;return t!==He?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(L1),this.setHSL(L1.h+t,L1.s+e,L1.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(L1),t.getHSL(Gi);let n=Qn(L1.h,Gi.h,e),s=Qn(L1.s,Gi.s,e),r=Qn(L1.l,Gi.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ce=new Xt;Xt.NAMES=V0;var oi=class extends Ue{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new k1,this.environmentIntensity=1,this.environmentRotation=new k1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}},e1=new N,y1=new N,ea=new N,M1=new N,yn=new N,Mn=new N,Ho=new N,na=new N,ia=new N,sa=new N,ra=new ue,aa=new ue,oa=new ue,B1=class i{constructor(t=new N,e=new N,n=new N){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),e1.subVectors(t,e),s.cross(e1);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){e1.subVectors(s,e),y1.subVectors(n,e),ea.subVectors(t,e);let a=e1.dot(e1),o=e1.dot(y1),l=e1.dot(ea),c=y1.dot(y1),u=y1.dot(ea),f=a*c-o*o;if(f===0)return r.set(0,0,0),null;let h=1/f,m=(c*l-o*u)*h,_=(a*u-o*l)*h;return r.set(1-m-_,_,m)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,M1)===null?!1:M1.x>=0&&M1.y>=0&&M1.x+M1.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,M1)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,M1.x),l.addScaledVector(a,M1.y),l.addScaledVector(o,M1.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return ra.setScalar(0),aa.setScalar(0),oa.setScalar(0),ra.fromBufferAttribute(t,e),aa.fromBufferAttribute(t,n),oa.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(ra,r.x),a.addScaledVector(aa,r.y),a.addScaledVector(oa,r.z),a}static isFrontFacing(t,e,n,s){return e1.subVectors(n,e),y1.subVectors(t,e),e1.cross(y1).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return e1.subVectors(this.c,this.b),y1.subVectors(this.a,this.b),e1.cross(y1).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;yn.subVectors(s,n),Mn.subVectors(r,n),na.subVectors(t,n);let l=yn.dot(na),c=Mn.dot(na);if(l<=0&&c<=0)return e.copy(n);ia.subVectors(t,s);let u=yn.dot(ia),f=Mn.dot(ia);if(u>=0&&f<=u)return e.copy(s);let h=l*f-u*c;if(h<=0&&l>=0&&u<=0)return a=l/(l-u),e.copy(n).addScaledVector(yn,a);sa.subVectors(t,r);let m=yn.dot(sa),_=Mn.dot(sa);if(_>=0&&m<=_)return e.copy(r);let y=m*c-l*_;if(y<=0&&c>=0&&_<=0)return o=c/(c-_),e.copy(n).addScaledVector(Mn,o);let p=u*_-m*f;if(p<=0&&f-u>=0&&m-_>=0)return Ho.subVectors(r,s),o=(f-u)/(f-u+(m-_)),e.copy(s).addScaledVector(Ho,o);let d=1/(p+y+h);return a=y*d,o=h*d,e.copy(n).addScaledVector(yn,a).addScaledVector(Mn,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},V1=class{constructor(t=new N(1/0,1/0,1/0),e=new N(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(n1.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(n1.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=n1.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,n1):n1.fromBufferAttribute(r,a),n1.applyMatrix4(t.matrixWorld),this.expandByPoint(n1);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Hi.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Hi.copy(n.boundingBox)),Hi.applyMatrix4(t.matrixWorld),this.union(Hi)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,n1),n1.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Yn),Wi.subVectors(this.max,Yn),Sn.subVectors(t.a,Yn),bn.subVectors(t.b,Yn),Tn.subVectors(t.c,Yn),N1.subVectors(bn,Sn),U1.subVectors(Tn,bn),en.subVectors(Sn,Tn);let e=[0,-N1.z,N1.y,0,-U1.z,U1.y,0,-en.z,en.y,N1.z,0,-N1.x,U1.z,0,-U1.x,en.z,0,-en.x,-N1.y,N1.x,0,-U1.y,U1.x,0,-en.y,en.x,0];return!la(e,Sn,bn,Tn,Wi)||(e=[1,0,0,0,1,0,0,0,1],!la(e,Sn,bn,Tn,Wi))?!1:(Xi.crossVectors(N1,U1),e=[Xi.x,Xi.y,Xi.z],la(e,Sn,bn,Tn,Wi))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,n1).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(n1).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(S1[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),S1[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),S1[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),S1[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),S1[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),S1[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),S1[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),S1[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(S1),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},S1=[new N,new N,new N,new N,new N,new N,new N,new N],n1=new N,Hi=new V1,Sn=new N,bn=new N,Tn=new N,N1=new N,U1=new N,en=new N,Yn=new N,Wi=new N,Xi=new N,nn=new N;function la(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){nn.fromArray(i,r);let o=s.x*Math.abs(nn.x)+s.y*Math.abs(nn.y)+s.z*Math.abs(nn.z),l=t.dot(nn),c=e.dot(nn),u=n.dot(nn);if(Math.max(-Math.max(l,c,u),Math.min(l,c,u))>o)return!1}return!0}var me=new N,qi=new It,d3=0,We=class extends s1{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:d3++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Sa,this.updateRanges=[],this.gpuType=o1,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)qi.fromBufferAttribute(this,e),qi.applyMatrix3(t),this.setXY(e,qi.x,qi.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)me.fromBufferAttribute(this,e),me.applyMatrix3(t),this.setXYZ(e,me.x,me.y,me.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)me.fromBufferAttribute(this,e),me.applyMatrix4(t),this.setXYZ(e,me.x,me.y,me.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)me.fromBufferAttribute(this,e),me.applyNormalMatrix(t),this.setXYZ(e,me.x,me.y,me.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)me.fromBufferAttribute(this,e),me.transformDirection(t),this.setXYZ(e,me.x,me.y,me.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Cn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ie(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Cn(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ie(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Cn(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ie(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Cn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ie(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Cn(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ie(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Ie(e,this.array),n=Ie(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Ie(e,this.array),n=Ie(n,this.array),s=Ie(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Ie(e,this.array),n=Ie(n,this.array),s=Ie(s,this.array),r=Ie(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Sa&&(t.usage=this.usage),t}dispose(){this.dispatchEvent({type:"dispose"})}};var li=class extends We{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var ci=class extends We{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var be=class extends We{constructor(t,e,n){super(new Float32Array(t),e,n)}},f3=new V1,Zn=new N,ca=new N,G1=class{constructor(t=new N,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):f3.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Zn.subVectors(t,this.center);let e=Zn.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Zn,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ca.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Zn.copy(t.center).add(ca)),this.expandByPoint(Zn.copy(t.center).sub(ca))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},p3=0,Ke=new he,ha=new Ue,En=new N,Ge=new V1,Jn=new V1,Me=new N,Fe=class i extends s1{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:p3++}),this.uuid=Vn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(B2(t)?ci:li)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Rt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ke.makeRotationFromQuaternion(t),this.applyMatrix4(Ke),this}rotateX(t){return Ke.makeRotationX(t),this.applyMatrix4(Ke),this}rotateY(t){return Ke.makeRotationY(t),this.applyMatrix4(Ke),this}rotateZ(t){return Ke.makeRotationZ(t),this.applyMatrix4(Ke),this}translate(t,e,n){return Ke.makeTranslation(t,e,n),this.applyMatrix4(Ke),this}scale(t,e,n){return Ke.makeScale(t,e,n),this.applyMatrix4(Ke),this}lookAt(t){return ha.lookAt(t),ha.updateMatrix(),this.applyMatrix4(ha.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(En).negate(),this.translate(En.x,En.y,En.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new be(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&Tt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new V1);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){At("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new N(-1/0,-1/0,-1/0),new N(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Ge.setFromBufferAttribute(r),this.morphTargetsRelative?(Me.addVectors(this.boundingBox.min,Ge.min),this.boundingBox.expandByPoint(Me),Me.addVectors(this.boundingBox.max,Ge.max),this.boundingBox.expandByPoint(Me)):(this.boundingBox.expandByPoint(Ge.min),this.boundingBox.expandByPoint(Ge.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&At('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new G1);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){At("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new N,1/0);return}if(t){let n=this.boundingSphere.center;if(Ge.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Jn.setFromBufferAttribute(o),this.morphTargetsRelative?(Me.addVectors(Ge.min,Jn.min),Ge.expandByPoint(Me),Me.addVectors(Ge.max,Jn.max),Ge.expandByPoint(Me)):(Ge.expandByPoint(Jn.min),Ge.expandByPoint(Jn.max))}Ge.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Me.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Me));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,u=o.count;c<u;c++)Me.fromBufferAttribute(o,c),l&&(En.fromBufferAttribute(t,c),Me.add(En)),s=Math.max(s,n.distanceToSquared(Me))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&At('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){At("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new We(new Float32Array(4*n.count),4));let a=this.getAttribute("tangent"),o=[],l=[];for(let x=0;x<n.count;x++)o[x]=new N,l[x]=new N;let c=new N,u=new N,f=new N,h=new It,m=new It,_=new It,y=new N,p=new N;function d(x,A,U){c.fromBufferAttribute(n,x),u.fromBufferAttribute(n,A),f.fromBufferAttribute(n,U),h.fromBufferAttribute(r,x),m.fromBufferAttribute(r,A),_.fromBufferAttribute(r,U),u.sub(c),f.sub(c),m.sub(h),_.sub(h);let w=1/(m.x*_.y-_.x*m.y);isFinite(w)&&(y.copy(u).multiplyScalar(_.y).addScaledVector(f,-m.y).multiplyScalar(w),p.copy(f).multiplyScalar(m.x).addScaledVector(u,-_.x).multiplyScalar(w),o[x].add(y),o[A].add(y),o[U].add(y),l[x].add(p),l[A].add(p),l[U].add(p))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let x=0,A=M.length;x<A;++x){let U=M[x],w=U.start,O=U.count;for(let H=w,X=w+O;H<X;H+=3)d(t.getX(H+0),t.getX(H+1),t.getX(H+2))}let b=new N,T=new N,R=new N,E=new N;function I(x){R.fromBufferAttribute(s,x),E.copy(R);let A=o[x];b.copy(A),b.sub(R.multiplyScalar(R.dot(A))).normalize(),T.crossVectors(E,A);let w=T.dot(l[x])<0?-1:1;a.setXYZW(x,b.x,b.y,b.z,w)}for(let x=0,A=M.length;x<A;++x){let U=M[x],w=U.start,O=U.count;for(let H=w,X=w+O;H<X;H+=3)I(t.getX(H+0)),I(t.getX(H+1)),I(t.getX(H+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new We(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let h=0,m=n.count;h<m;h++)n.setXYZ(h,0,0,0);let s=new N,r=new N,a=new N,o=new N,l=new N,c=new N,u=new N,f=new N;if(t)for(let h=0,m=t.count;h<m;h+=3){let _=t.getX(h+0),y=t.getX(h+1),p=t.getX(h+2);s.fromBufferAttribute(e,_),r.fromBufferAttribute(e,y),a.fromBufferAttribute(e,p),u.subVectors(a,r),f.subVectors(s,r),u.cross(f),o.fromBufferAttribute(n,_),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,p),o.add(u),l.add(u),c.add(u),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let h=0,m=e.count;h<m;h+=3)s.fromBufferAttribute(e,h+0),r.fromBufferAttribute(e,h+1),a.fromBufferAttribute(e,h+2),u.subVectors(a,r),f.subVectors(s,r),u.cross(f),n.setXYZ(h+0,u.x,u.y,u.z),n.setXYZ(h+1,u.x,u.y,u.z),n.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Me.fromBufferAttribute(t,e),Me.normalize(),t.setXYZ(e,Me.x,Me.y,Me.z)}toNonIndexed(){function t(o,l){let c=o.array,u=o.itemSize,f=o.normalized,h=new c.constructor(l.length*u),m=0,_=0;for(let y=0,p=l.length;y<p;y++){o.isInterleavedBufferAttribute?m=l[y]*o.data.stride+o.offset:m=l[y]*u;for(let d=0;d<u;d++)h[_++]=c[m++]}return new We(h,u,f)}if(this.index===null)return Tt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let u=0,f=c.length;u<f;u++){let h=c[u],m=t(h,n);l.push(m)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],u=[];for(let f=0,h=c.length;f<h;f++){let m=c[f];u.push(m.toJSON(t.data))}u.length>0&&(s[l]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let u=s[c];this.setAttribute(c,u.clone(e))}let r=t.morphAttributes;for(let c in r){let u=[],f=r[c];for(let h=0,m=f.length;h<m;h++)u.push(f[h].clone(e));this.morphAttributes[c]=u}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,u=a.length;c<u;c++){let f=a[c];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}};var m3=0,A1=class extends s1{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:m3++}),this.uuid=Vn(),this.name="",this.type="Material",this.blending=on,this.side=E1,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=fs,this.blendDst=ps,this.blendEquation=z1,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Xt(0,0,0),this.blendAlpha=0,this.depthFunc=ln,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ma,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=an,this.stencilZFail=an,this.stencilZPass=an,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){Tt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){Tt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==on&&(n.blending=this.blending),this.side!==E1&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==fs&&(n.blendSrc=this.blendSrc),this.blendDst!==ps&&(n.blendDst=this.blendDst),this.blendEquation!==z1&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==ln&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ma&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==an&&(n.stencilFail=this.stencilFail),this.stencilZFail!==an&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==an&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.allowOverride===!1&&(n.allowOverride=!1),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var b1=new N,ua=new N,Yi=new N,F1=new N,da=new N,Zi=new N,fa=new N,H1=class{constructor(t=new N,e=new N(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,b1)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=b1.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(b1.copy(this.origin).addScaledVector(this.direction,e),b1.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){ua.copy(t).add(e).multiplyScalar(.5),Yi.copy(e).sub(t).normalize(),F1.copy(this.origin).sub(ua);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Yi),o=F1.dot(this.direction),l=-F1.dot(Yi),c=F1.lengthSq(),u=Math.abs(1-a*a),f,h,m,_;if(u>0)if(f=a*l-o,h=a*o-l,_=r*u,f>=0)if(h>=-_)if(h<=_){let y=1/u;f*=y,h*=y,m=f*(f+a*h+2*o)+h*(a*f+h+2*l)+c}else h=r,f=Math.max(0,-(a*h+o)),m=-f*f+h*(h+2*l)+c;else h=-r,f=Math.max(0,-(a*h+o)),m=-f*f+h*(h+2*l)+c;else h<=-_?(f=Math.max(0,-(-a*r+o)),h=f>0?-r:Math.min(Math.max(-r,-l),r),m=-f*f+h*(h+2*l)+c):h<=_?(f=0,h=Math.min(Math.max(-r,-l),r),m=h*(h+2*l)+c):(f=Math.max(0,-(a*r+o)),h=f>0?r:Math.min(Math.max(-r,-l),r),m=-f*f+h*(h+2*l)+c);else h=a>0?-r:r,f=Math.max(0,-(a*h+o)),m=-f*f+h*(h+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(ua).addScaledVector(Yi,h),m}intersectSphere(t,e){b1.subVectors(t.center,this.origin);let n=b1.dot(this.direction),s=b1.dot(b1)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,h=this.origin;return c>=0?(n=(t.min.x-h.x)*c,s=(t.max.x-h.x)*c):(n=(t.max.x-h.x)*c,s=(t.min.x-h.x)*c),u>=0?(r=(t.min.y-h.y)*u,a=(t.max.y-h.y)*u):(r=(t.max.y-h.y)*u,a=(t.min.y-h.y)*u),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),f>=0?(o=(t.min.z-h.z)*f,l=(t.max.z-h.z)*f):(o=(t.max.z-h.z)*f,l=(t.min.z-h.z)*f),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,b1)!==null}intersectTriangle(t,e,n,s,r){da.subVectors(e,t),Zi.subVectors(n,t),fa.crossVectors(da,Zi);let a=this.direction.dot(fa),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;F1.subVectors(this.origin,t);let l=o*this.direction.dot(Zi.crossVectors(F1,Zi));if(l<0)return null;let c=o*this.direction.dot(da.cross(F1));if(c<0||l+c>a)return null;let u=-o*F1.dot(fa);return u<0?null:this.at(u/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},cn=class extends A1{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Xt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new k1,this.combine=Da,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Wo=new he,sn=new H1,Ji=new G1,Xo=new N,Ki=new N,$i=new N,ji=new N,pa=new N,Qi=new N,qo=new N,ts=new N,Oe=class extends Ue{constructor(t=new Fe,e=new cn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Qi.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let u=o[l],f=r[l];u!==0&&(pa.fromBufferAttribute(f,t),a?Qi.addScaledVector(pa,u):Qi.addScaledVector(pa.sub(e),u))}e.add(Qi)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ji.copy(n.boundingSphere),Ji.applyMatrix4(r),sn.copy(t.ray).recast(t.near),!(Ji.containsPoint(sn.origin)===!1&&(sn.intersectSphere(Ji,Xo)===null||sn.origin.distanceToSquared(Xo)>(t.far-t.near)**2))&&(Wo.copy(r).invert(),sn.copy(t.ray).applyMatrix4(Wo),!(n.boundingBox!==null&&sn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,sn)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,h=r.groups,m=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,y=h.length;_<y;_++){let p=h[_],d=a[p.materialIndex],M=Math.max(p.start,m.start),b=Math.min(o.count,Math.min(p.start+p.count,m.start+m.count));for(let T=M,R=b;T<R;T+=3){let E=o.getX(T),I=o.getX(T+1),x=o.getX(T+2);s=es(this,d,t,n,c,u,f,E,I,x),s&&(s.faceIndex=Math.floor(T/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let _=Math.max(0,m.start),y=Math.min(o.count,m.start+m.count);for(let p=_,d=y;p<d;p+=3){let M=o.getX(p),b=o.getX(p+1),T=o.getX(p+2);s=es(this,a,t,n,c,u,f,M,b,T),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,y=h.length;_<y;_++){let p=h[_],d=a[p.materialIndex],M=Math.max(p.start,m.start),b=Math.min(l.count,Math.min(p.start+p.count,m.start+m.count));for(let T=M,R=b;T<R;T+=3){let E=T,I=T+1,x=T+2;s=es(this,d,t,n,c,u,f,E,I,x),s&&(s.faceIndex=Math.floor(T/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let _=Math.max(0,m.start),y=Math.min(l.count,m.start+m.count);for(let p=_,d=y;p<d;p+=3){let M=p,b=p+1,T=p+2;s=es(this,a,t,n,c,u,f,M,b,T),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}}};function g3(i,t,e,n,s,r,a,o){let l;if(t.side===Le?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===E1,o),l===null)return null;ts.copy(o),ts.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(ts);return c<e.near||c>e.far?null:{distance:c,point:ts.clone(),object:i}}function es(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,Ki),i.getVertexPosition(l,$i),i.getVertexPosition(c,ji);let u=g3(i,t,e,n,Ki,$i,ji,qo);if(u){let f=new N;B1.getBarycoord(qo,Ki,$i,ji,f),s&&(u.uv=B1.getInterpolatedAttribute(s,o,l,c,f,new It)),r&&(u.uv1=B1.getInterpolatedAttribute(r,o,l,c,f,new It)),a&&(u.normal=B1.getInterpolatedAttribute(a,o,l,c,f,new N),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let h={a:o,b:l,c,normal:new N,materialIndex:0};B1.getNormal(Ki,$i,ji,h.normal),u.face=h,u.barycoord=f}return u}var Rs=class extends Ne{constructor(t=null,e=1,n=1,s,r,a,o,l,c=Se,u=Se,f,h){super(null,a,o,l,c,u,s,r,f,h),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ma=new N,_3=new N,x3=new Rt,$e=class{constructor(t=new N(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=ma.subVectors(n,e).cross(_3.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(ma),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||x3.getNormalMatrix(t),s=this.coplanarPoint(ma).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},rn=new G1,v3=new It(.5,.5),ns=new N,hi=class{constructor(t=new $e,e=new $e,n=new $e,s=new $e,r=new $e,a=new $e){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=i1,n=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],u=r[4],f=r[5],h=r[6],m=r[7],_=r[8],y=r[9],p=r[10],d=r[11],M=r[12],b=r[13],T=r[14],R=r[15];if(s[0].setComponents(c-a,m-u,d-_,R-M).normalize(),s[1].setComponents(c+a,m+u,d+_,R+M).normalize(),s[2].setComponents(c+o,m+f,d+y,R+b).normalize(),s[3].setComponents(c-o,m-f,d-y,R-b).normalize(),n)s[4].setComponents(l,h,p,T).normalize(),s[5].setComponents(c-l,m-h,d-p,R-T).normalize();else if(s[4].setComponents(c-l,m-h,d-p,R-T).normalize(),e===i1)s[5].setComponents(c+l,m+h,d+p,R+T).normalize();else if(e===ii)s[5].setComponents(l,h,p,T).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),rn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),rn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(rn)}intersectsSprite(t){rn.center.set(0,0,0);let e=v3.distanceTo(t.center);return rn.radius=.7071067811865476+e,rn.applyMatrix4(t.matrixWorld),this.intersectsSphere(rn)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(ns.x=s.normal.x>0?t.max.x:t.min.x,ns.y=s.normal.y>0?t.max.y:t.min.y,ns.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ns)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Nn=class extends A1{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Xt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Ps=new N,Is=new N,Yo=new he,Kn=new H1,is=new G1,ga=new N,Zo=new N,Ds=class extends Ue{constructor(t=new Fe,e=new Nn){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)Ps.fromBufferAttribute(e,s-1),Is.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=Ps.distanceTo(Is);t.setAttribute("lineDistance",new be(n,1))}else Tt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),is.copy(n.boundingSphere),is.applyMatrix4(s),is.radius+=r,t.ray.intersectsSphere(is)===!1)return;Yo.copy(s).invert(),Kn.copy(t.ray).applyMatrix4(Yo);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=this.isLineSegments?2:1,u=n.index,h=n.attributes.position;if(u!==null){let m=Math.max(0,a.start),_=Math.min(u.count,a.start+a.count);for(let y=m,p=_-1;y<p;y+=c){let d=u.getX(y),M=u.getX(y+1),b=ss(this,t,Kn,l,d,M,y);b&&e.push(b)}if(this.isLineLoop){let y=u.getX(_-1),p=u.getX(m),d=ss(this,t,Kn,l,y,p,_-1);d&&e.push(d)}}else{let m=Math.max(0,a.start),_=Math.min(h.count,a.start+a.count);for(let y=m,p=_-1;y<p;y+=c){let d=ss(this,t,Kn,l,y,y+1,y);d&&e.push(d)}if(this.isLineLoop){let y=ss(this,t,Kn,l,_-1,m,_-1);y&&e.push(y)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function ss(i,t,e,n,s,r,a){let o=i.geometry.attributes.position;if(Ps.fromBufferAttribute(o,s),Is.fromBufferAttribute(o,r),e.distanceSqToSegment(Ps,Is,ga,Zo)>n)return;ga.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(ga);if(!(c<t.near||c>t.far))return{distance:c,point:Zo.clone().applyMatrix4(i.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:i}}var Jo=new N,Ko=new N,ui=class extends Ds{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let s=0,r=e.count;s<r;s+=2)Jo.fromBufferAttribute(e,s),Ko.fromBufferAttribute(e,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+Jo.distanceTo(Ko);t.setAttribute("lineDistance",new be(n,1))}else Tt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var Ls=class extends A1{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Xt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},$o=new he,ba=new H1,rs=new G1,as=new N,di=class extends Ue{constructor(t=new Fe,e=new Ls){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),rs.copy(n.boundingSphere),rs.applyMatrix4(s),rs.radius+=r,t.ray.intersectsSphere(rs)===!1)return;$o.copy(s).invert(),ba.copy(t.ray).applyMatrix4($o);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,f=n.attributes.position;if(c!==null){let h=Math.max(0,a.start),m=Math.min(c.count,a.start+a.count);for(let _=h,y=m;_<y;_++){let p=c.getX(_);as.fromBufferAttribute(f,p),jo(as,p,l,s,t,e,this)}}else{let h=Math.max(0,a.start),m=Math.min(f.count,a.start+a.count);for(let _=h,y=m;_<y;_++)as.fromBufferAttribute(f,_),jo(as,_,l,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function jo(i,t,e,n,s,r,a){let o=ba.distanceSqToPoint(i);if(o<e){let l=new N;ba.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var fi=class extends Ne{constructor(t=[],e=J1,n,s,r,a,o,l,c,u){super(t,e,n,s,r,a,o,l,c,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var w1=class extends Ne{constructor(t,e,n=a1,s,r,a,o=Se,l=Se,c,u=f1,f=1){if(u!==f1&&u!==$1)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:t,height:e,depth:f};super(h,s,r,a,o,l,u,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Dn(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Ns=class extends w1{constructor(t,e=a1,n=J1,s,r,a=Se,o=Se,l,c=f1){let u={width:t,height:t,depth:1},f=[u,u,u,u,u,u];super(t,t,e,n,s,r,a,o,l,c),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},pi=class extends Ne{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Un=class i extends Fe{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],u=[],f=[],h=0,m=0;_("z","y","x",-1,-1,n,e,t,a,r,0),_("z","y","x",1,-1,n,e,-t,a,r,1),_("x","z","y",1,1,t,n,e,s,a,2),_("x","z","y",1,-1,t,n,-e,s,a,3),_("x","y","z",1,-1,t,e,n,s,r,4),_("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new be(c,3)),this.setAttribute("normal",new be(u,3)),this.setAttribute("uv",new be(f,2));function _(y,p,d,M,b,T,R,E,I,x,A){let U=T/I,w=R/x,O=T/2,H=R/2,X=E/2,D=I+1,B=x+1,V=0,K=0,Q=new N;for(let it=0;it<B;it++){let pt=it*w-H;for(let vt=0;vt<D;vt++){let Ht=vt*U-O;Q[y]=Ht*M,Q[p]=pt*b,Q[d]=X,c.push(Q.x,Q.y,Q.z),Q[y]=0,Q[p]=0,Q[d]=E>0?1:-1,u.push(Q.x,Q.y,Q.z),f.push(vt/I),f.push(1-it/x),V+=1}}for(let it=0;it<x;it++)for(let pt=0;pt<I;pt++){let vt=h+pt+D*it,Ht=h+pt+D*(it+1),Yt=h+(pt+1)+D*(it+1),Nt=h+(pt+1)+D*it;l.push(vt,Ht,Nt),l.push(Ht,Yt,Nt),K+=6}o.addGroup(m,K,A),m+=K,h+=V}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function y3(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=G0(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=E3(i,t,r,e)),i.length>80*e){o=i[0],l=i[1];let u=o,f=l;for(let h=e;h<s;h+=e){let m=i[h],_=i[h+1];m<o&&(o=m),_<l&&(l=_),m>u&&(u=m),_>f&&(f=_)}c=Math.max(u-o,f-l),c=c!==0?32767/c:0}return mi(r,a,e,o,l,c,0),a}function G0(i,t,e,n,s){let r;if(s===F3(i,t,e,n)>0)for(let a=t;a<e;a+=n)r=Qo(a/n|0,i[a],i[a+1],r);else for(let a=e-n;a>=t;a-=n)r=Qo(a/n|0,i[a],i[a+1],r);return r&&Fn(r,r.next)&&(_i(r),r=r.next),r}function hn(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Fn(e,e.next)||oe(e.prev,e,e.next)===0)){if(_i(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function mi(i,t,e,n,s,r,a){if(!i)return;!a&&r&&P3(i,n,s,r);let o=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?S3(i,n,s,r):M3(i)){t.push(l.i,i.i,c.i),_i(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=b3(hn(i),t),mi(i,t,e,n,s,r,2)):a===2&&T3(i,t,e,n,s,r):mi(hn(i),t,e,n,s,r,1);break}}}function M3(i){let t=i.prev,e=i,n=i.next;if(oe(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,u=Math.min(s,r,a),f=Math.min(o,l,c),h=Math.max(s,r,a),m=Math.max(o,l,c),_=n.next;for(;_!==t;){if(_.x>=u&&_.x<=h&&_.y>=f&&_.y<=m&&$n(s,o,r,l,a,c,_.x,_.y)&&oe(_.prev,_,_.next)>=0)return!1;_=_.next}return!0}function S3(i,t,e,n){let s=i.prev,r=i,a=i.next;if(oe(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,u=s.y,f=r.y,h=a.y,m=Math.min(o,l,c),_=Math.min(u,f,h),y=Math.max(o,l,c),p=Math.max(u,f,h),d=Ta(m,_,t,e,n),M=Ta(y,p,t,e,n),b=i.prevZ,T=i.nextZ;for(;b&&b.z>=d&&T&&T.z<=M;){if(b.x>=m&&b.x<=y&&b.y>=_&&b.y<=p&&b!==s&&b!==a&&$n(o,u,l,f,c,h,b.x,b.y)&&oe(b.prev,b,b.next)>=0||(b=b.prevZ,T.x>=m&&T.x<=y&&T.y>=_&&T.y<=p&&T!==s&&T!==a&&$n(o,u,l,f,c,h,T.x,T.y)&&oe(T.prev,T,T.next)>=0))return!1;T=T.nextZ}for(;b&&b.z>=d;){if(b.x>=m&&b.x<=y&&b.y>=_&&b.y<=p&&b!==s&&b!==a&&$n(o,u,l,f,c,h,b.x,b.y)&&oe(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;T&&T.z<=M;){if(T.x>=m&&T.x<=y&&T.y>=_&&T.y<=p&&T!==s&&T!==a&&$n(o,u,l,f,c,h,T.x,T.y)&&oe(T.prev,T,T.next)>=0)return!1;T=T.nextZ}return!0}function b3(i,t){let e=i;do{let n=e.prev,s=e.next.next;!Fn(n,s)&&W0(n,e,e.next,s)&&gi(n,s)&&gi(s,n)&&(t.push(n.i,e.i,s.i),_i(e),_i(e.next),e=i=s),e=e.next}while(e!==i);return hn(e)}function T3(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&L3(a,o)){let l=X0(a,o);a=hn(a,a.next),l=hn(l,l.next),mi(a,t,e,n,s,r,0),mi(l,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function E3(i,t,e,n){let s=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,l=r<a-1?t[r+1]*n:i.length,c=G0(i,o,l,n,!1);c===c.next&&(c.steiner=!0),s.push(D3(c))}s.sort(A3);for(let r=0;r<s.length;r++)e=w3(s[r],e);return e}function A3(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function w3(i,t){let e=C3(i,t);if(!e)return t;let n=X0(e,i);return hn(n,n.next),hn(e,e.next)}function C3(i,t){let e=t,n=i.x,s=i.y,r=-1/0,a;if(Fn(i,e))return e;do{if(Fn(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let f=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=n&&f>r&&(r=f,a=e.x<e.next.x?e:e.next,f===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,u=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&H0(s<c?n:r,s,l,c,s<c?r:n,s,e.x,e.y)){let f=Math.abs(s-e.y)/(n-e.x);gi(e,i)&&(f<u||f===u&&(e.x>a.x||e.x===a.x&&R3(a,e)))&&(a=e,u=f)}e=e.next}while(e!==o);return a}function R3(i,t){return oe(i.prev,i,t.prev)<0&&oe(t.next,i,i.next)<0}function P3(i,t,e,n){let s=i;do s.z===0&&(s.z=Ta(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,I3(s)}function I3(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,e*=2}while(t>1);return i}function Ta(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function D3(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function H0(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function $n(i,t,e,n,s,r,a,o){return!(i===a&&t===o)&&H0(i,t,e,n,s,r,a,o)}function L3(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!N3(i,t)&&(gi(i,t)&&gi(t,i)&&U3(i,t)&&(oe(i.prev,i,t.prev)||oe(i,t.prev,t))||Fn(i,t)&&oe(i.prev,i,i.next)>0&&oe(t.prev,t,t.next)>0)}function oe(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Fn(i,t){return i.x===t.x&&i.y===t.y}function W0(i,t,e,n){let s=ls(oe(i,t,e)),r=ls(oe(i,t,n)),a=ls(oe(e,n,i)),o=ls(oe(e,n,t));return!!(s!==r&&a!==o||s===0&&os(i,e,t)||r===0&&os(i,n,t)||a===0&&os(e,i,n)||o===0&&os(e,t,n))}function os(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function ls(i){return i>0?1:i<0?-1:0}function N3(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&W0(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function gi(i,t){return oe(i.prev,i,i.next)<0?oe(i,t,i.next)>=0&&oe(i,i.prev,t)>=0:oe(i,t,i.prev)<0||oe(i,i.next,t)<0}function U3(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function X0(i,t){let e=Ea(i.i,i.x,i.y),n=Ea(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Qo(i,t,e,n){let s=Ea(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function _i(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Ea(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function F3(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var Aa=class{static triangulate(t,e,n=2){return y3(t,e,n)}},xi=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];t0(t),e0(n,t);let a=t.length;e.forEach(t0);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,e0(n,e[l]);let o=Aa.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function t0(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function e0(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var vi=class i extends Fe{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,u=l+1,f=t/o,h=e/l,m=[],_=[],y=[],p=[];for(let d=0;d<u;d++){let M=d*h-a;for(let b=0;b<c;b++){let T=b*f-r;_.push(T,-M,0),y.push(0,0,1),p.push(b/o),p.push(1-d/l)}}for(let d=0;d<l;d++)for(let M=0;M<o;M++){let b=M+c*d,T=M+c*(d+1),R=M+1+c*(d+1),E=M+1+c*d;m.push(b,T,E),m.push(T,R,E)}this.setIndex(m),this.setAttribute("position",new be(_,3)),this.setAttribute("normal",new be(y,3)),this.setAttribute("uv",new be(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};function dn(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(n0(s))s.isRenderTargetTexture?(Tt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(n0(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function Pe(i){let t={};for(let e=0;e<i.length;e++){let n=dn(i[e]);for(let s in n)t[s]=n[s]}return t}function n0(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function O3(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Qa(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Gt.workingColorSpace}var q0={clone:dn,merge:Pe},B3=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,z3=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,De=class extends A1{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=B3,this.fragmentShader=z3,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=dn(t.uniforms),this.uniformsGroups=O3(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Us=class extends De{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var Fs=class extends A1{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=R0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Os=class extends A1{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function cs(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}var W1=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Bs=class extends W1{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:xa,endingEnd:xa}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case va:r=t,o=2*e-n;break;case ya:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case va:a=t,l=2*n-e;break;case ya:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,u=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*u,this._offsetNext=a*u}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,u=this._offsetPrev,f=this._offsetNext,h=this._weightPrev,m=this._weightNext,_=(n-e)/(s-e),y=_*_,p=y*_,d=-h*p+2*h*y-h*_,M=(1+h)*p+(-1.5-2*h)*y+(-.5+h)*_+1,b=(-1-m)*p+(1.5+m)*y+.5*_,T=m*p-m*y;for(let R=0;R!==o;++R)r[R]=d*a[u+R]+M*a[c+R]+b*a[l+R]+T*a[f+R];return r}},zs=class extends W1{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,u=(n-e)/(s-e),f=1-u;for(let h=0;h!==o;++h)r[h]=a[c+h]*f+a[l+h]*u;return r}},ks=class extends W1{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Vs=class extends W1{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,u=this.settings||this.DefaultSettings_,f=u.inTangents,h=u.outTangents;if(!f||!h){let y=(n-e)/(s-e),p=1-y;for(let d=0;d!==o;++d)r[d]=a[c+d]*p+a[l+d]*y;return r}let m=o*2,_=t-1;for(let y=0;y!==o;++y){let p=a[c+y],d=a[l+y],M=_*m+y*2,b=h[M],T=h[M+1],R=t*m+y*2,E=f[R],I=f[R+1],x=(n-e)/(s-e),A,U,w,O,H;for(let X=0;X<8;X++){A=x*x,U=A*x,w=1-x,O=w*w,H=O*w;let B=H*e+3*O*x*b+3*w*A*E+U*s-n;if(Math.abs(B)<1e-10)break;let V=3*O*(b-e)+6*w*x*(E-b)+3*A*(s-E);if(Math.abs(V)<1e-10)break;x=x-B/V,x=Math.max(0,Math.min(1,x))}r[y]=H*p+3*O*x*T+3*w*A*I+U*d}return r}},Ye=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=cs(e,this.TimeBufferType),this.values=cs(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:cs(t.times,Array),values:cs(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new ks(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new zs(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Bs(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Vs(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.settings=this.settings),e}setInterpolation(t){let e;switch(t){case ti:e=this.InterpolantFactoryMethodDiscrete;break;case Ts:e=this.InterpolantFactoryMethodLinear;break;case ds:e=this.InterpolantFactoryMethodSmooth;break;case _a:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Tt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ti;case this.InterpolantFactoryMethodLinear:return Ts;case this.InterpolantFactoryMethodSmooth:return ds;case this.InterpolantFactoryMethodBezier:return _a}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(At("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(At("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){At("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){At("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&z2(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){At("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===ds,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],u=t[o+1];if(c!==u&&(o!==1||c!==t[0]))if(s)l=!0;else{let f=o*n,h=f-n,m=f+n;for(let _=0;_!==n;++_){let y=e[f+_];if(y!==e[h+_]||y!==e[m+_]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let f=o*n,h=a*n;for(let m=0;m!==n;++m)e[h+m]=e[f+m]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};Ye.prototype.ValueTypeName="";Ye.prototype.TimeBufferType=Float32Array;Ye.prototype.ValueBufferType=Float32Array;Ye.prototype.DefaultInterpolation=Ts;var X1=class extends Ye{constructor(t,e,n){super(t,e,n)}};X1.prototype.ValueTypeName="bool";X1.prototype.ValueBufferType=Array;X1.prototype.DefaultInterpolation=ti;X1.prototype.InterpolantFactoryMethodLinear=void 0;X1.prototype.InterpolantFactoryMethodSmooth=void 0;var Gs=class extends Ye{constructor(t,e,n,s){super(t,e,n,s)}};Gs.prototype.ValueTypeName="color";var Hs=class extends Ye{constructor(t,e,n,s){super(t,e,n,s)}};Hs.prototype.ValueTypeName="number";var Ws=class extends W1{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let u=c+o;c!==u;c+=4)Xe.slerpFlat(r,0,a,c-o,a,c,l);return r}},yi=class extends Ye{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Ws(this.times,this.values,this.getValueSize(),t)}};yi.prototype.ValueTypeName="quaternion";yi.prototype.InterpolantFactoryMethodSmooth=void 0;var q1=class extends Ye{constructor(t,e,n){super(t,e,n)}};q1.prototype.ValueTypeName="string";q1.prototype.ValueBufferType=Array;q1.prototype.DefaultInterpolation=ti;q1.prototype.InterpolantFactoryMethodLinear=void 0;q1.prototype.InterpolantFactoryMethodSmooth=void 0;var Xs=class extends Ye{constructor(t,e,n,s){super(t,e,n,s)}};Xs.prototype.ValueTypeName="vector";var qs=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(u){o++,r===!1&&s.onStart!==void 0&&s.onStart(u,a,o),r=!0},this.itemEnd=function(u){a++,s.onProgress!==void 0&&s.onProgress(u,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return l?l(u):u},this.setURLModifier=function(u){return l=u,this},this.addHandler=function(u,f){return c.push(u,f),this},this.removeHandler=function(u){let f=c.indexOf(u);return f!==-1&&c.splice(f,2),this},this.getHandler=function(u){for(let f=0,h=c.length;f<h;f+=2){let m=c[f],_=c[f+1];if(m.global&&(m.lastIndex=0),m.test(u))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Y0=new qs,Ys=class{constructor(t){this.manager=t!==void 0?t:Y0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}abort(){return this}};Ys.DEFAULT_MATERIAL_NAME="__DEFAULT";var hs=new N,us=new Xe,h1=new N,Mi=class extends Ue{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new he,this.projectionMatrix=new he,this.projectionMatrixInverse=new he,this.coordinateSystem=i1,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(hs,us,h1),h1.x===1&&h1.y===1&&h1.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(hs,us,h1.set(1,1,1)).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorld.decompose(hs,us,h1),h1.x===1&&h1.y===1&&h1.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(hs,us,h1.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},O1=new N,i0=new It,s0=new It,Re=class extends Mi{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=In*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(jn*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return In*2*Math.atan(Math.tan(jn*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){O1.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(O1.x,O1.y).multiplyScalar(-t/O1.z),O1.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(O1.x,O1.y).multiplyScalar(-t/O1.z)}getViewSize(t,e){return this.getViewBounds(t,i0,s0),e.subVectors(s0,i0)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(jn*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Si=class extends Mi{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=u*this.view.offsetY,l=o-u*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var An=-90,wn=1,Zs=class extends Ue{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Re(An,wn,t,e);s.layers=this.layers,this.add(s);let r=new Re(An,wn,t,e);r.layers=this.layers,this.add(r);let a=new Re(An,wn,t,e);a.layers=this.layers,this.add(a);let o=new Re(An,wn,t,e);o.layers=this.layers,this.add(o);let l=new Re(An,wn,t,e);l.layers=this.layers,this.add(l);let c=new Re(An,wn,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===i1)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===ii)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,u]=this.children,f=t.getRenderTarget(),h=t.getActiveCubeFace(),m=t.getActiveMipmapLevel(),_=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.generateMipmaps;n.texture.generateMipmaps=!1;let p=!1;t.isWebGLRenderer===!0?p=t.state.buffers.depth.getReversed():p=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.generateMipmaps=y,t.setRenderTarget(n,5,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,u),t.setRenderTarget(f,h,m),t.xr.enabled=_,n.texture.needsPMREMUpdate=!0}},Js=class extends Re{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t}};var to="\\[\\]\\.:\\/",k3=new RegExp("["+to+"]","g"),eo="[^"+to+"]",V3="[^"+to.replace("\\.","")+"]",G3=/((?:WC+[\/:])*)/.source.replace("WC",eo),H3=/(WCOD+)?/.source.replace("WCOD",V3),W3=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",eo),X3=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",eo),q3=new RegExp("^"+G3+H3+W3+X3+"$"),Y3=["material","materials","bones","map"],wa=class{constructor(t,e,n){let s=n||se.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},se=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(k3,"")}static parseTrackName(t){let e=q3.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Y3.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Tt("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){At("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){At("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){At("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===c){c=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){At("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){At("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){At("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){At("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;At("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){At("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){At("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};se.Composite=wa;se.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};se.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};se.prototype.GetterByBindingType=[se.prototype._getValue_direct,se.prototype._getValue_array,se.prototype._getValue_arrayElement,se.prototype._getValue_toArray];se.prototype.SetterByBindingTypeAndVersioning=[[se.prototype._setValue_direct,se.prototype._setValue_direct_setNeedsUpdate,se.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[se.prototype._setValue_array,se.prototype._setValue_array_setNeedsUpdate,se.prototype._setValue_array_setMatrixWorldNeedsUpdate],[se.prototype._setValue_arrayElement,se.prototype._setValue_arrayElement_setNeedsUpdate,se.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[se.prototype._setValue_fromArray,se.prototype._setValue_fromArray_setNeedsUpdate,se.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Q5=new Float32Array(1);var On=class{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Bt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(Bt(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var Ca=class i{static{i.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};var bi=class extends s1{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){if(t===void 0){Tt("Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};function no(i,t,e,n){let s=Z3(n);switch(e){case Xa:return i*t;case Ya:return i*t/s.components*s.byteLength;case nr:return i*t/s.components*s.byteLength;case j1:return i*t*2/s.components*s.byteLength;case ir:return i*t*2/s.components*s.byteLength;case qa:return i*t*3/s.components*s.byteLength;case Qe:return i*t*4/s.components*s.byteLength;case sr:return i*t*4/s.components*s.byteLength;case Ci:case Ri:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Pi:case Ii:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case ar:case lr:return Math.max(i,16)*Math.max(t,8)/4;case rr:case or:return Math.max(i,8)*Math.max(t,8)/2;case cr:case hr:case dr:case fr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ur:case Di:case pr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case mr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case gr:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case _r:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case xr:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case vr:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case yr:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Mr:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Sr:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case br:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Tr:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Er:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case Ar:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case wr:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Cr:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Rr:case Pr:case Ir:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Dr:case Lr:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Li:case Nr:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Z3(i){switch(i){case Ze:case Va:return{byteLength:1,components:1};case zn:case Ga:case m1:return{byteLength:2,components:1};case tr:case er:return{byteLength:2,components:4};case a1:case Qs:case o1:return{byteLength:4,components:1};case Ha:case Wa:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"184"}}));typeof window<"u"&&(window.__THREE__?Tt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="184");function g2(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function K3(i){let t=new WeakMap;function e(o,l){let c=o.array,u=o.usage,f=c.byteLength,h=i.createBuffer();i.bindBuffer(l,h),i.bufferData(l,c,u),o.onUploadCallback();let m;if(c instanceof Float32Array)m=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)m=i.HALF_FLOAT;else if(c instanceof Uint16Array)o.isFloat16BufferAttribute?m=i.HALF_FLOAT:m=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)m=i.SHORT;else if(c instanceof Uint32Array)m=i.UNSIGNED_INT;else if(c instanceof Int32Array)m=i.INT;else if(c instanceof Int8Array)m=i.BYTE;else if(c instanceof Uint8Array)m=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)m=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:h,type:m,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:f}}function n(o,l,c){let u=l.array,f=l.updateRanges;if(i.bindBuffer(c,o),f.length===0)i.bufferSubData(c,0,u);else{f.sort((m,_)=>m.start-_.start);let h=0;for(let m=1;m<f.length;m++){let _=f[h],y=f[m];y.start<=_.start+_.count+1?_.count=Math.max(_.count,y.start+y.count-_.start):(++h,f[h]=y)}f.length=h+1;for(let m=0,_=f.length;m<_;m++){let y=f[m];i.bufferSubData(c,y.start*u.BYTES_PER_ELEMENT,u,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let l=t.get(o);l&&(i.deleteBuffer(l.buffer),t.delete(o))}function a(o,l){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let u=t.get(o);(!u||u.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let c=t.get(o);if(c===void 0)t.set(o,e(o,l));else if(c.version<o.version){if(c.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,o,l),c.version=o.version}}return{get:s,remove:r,update:a}}var $3=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,j3=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Q3=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,tl=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,el=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,nl=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,il=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,sl=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,rl=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,al=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ol=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,ll=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,cl=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,hl=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,ul=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,dl=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,fl=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,pl=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ml=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,gl=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,_l=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,xl=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,vl=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,yl=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Ml=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Sl=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,bl=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Tl=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,El=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Al=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,wl="gl_FragColor = linearToOutputTexel( gl_FragColor );",Cl=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Rl=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Pl=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
#endif`,Il=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Dl=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ll=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Nl=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Ul=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Fl=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Ol=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Bl=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,zl=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,kl=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Vl=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Gl=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Hl=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Wl=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Xl=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ql=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Yl=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Zl=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Jl=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
		vec3 iridescenceFresnelDielectric;
		vec3 iridescenceFresnelMetallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
vec3 BRDF_GGX_Multiscatter( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 singleScatter = BRDF_GGX( lightDir, viewDir, normal, material );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 dfgV = texture2D( dfgLUT, vec2( material.roughness, dotNV ) ).rg;
	vec2 dfgL = texture2D( dfgLUT, vec2( material.roughness, dotNL ) ).rg;
	vec3 FssEss_V = material.specularColorBlended * dfgV.x + material.specularF90 * dfgV.y;
	vec3 FssEss_L = material.specularColorBlended * dfgL.x + material.specularF90 * dfgL.y;
	float Ess_V = dfgV.x + dfgV.y;
	float Ess_L = dfgL.x + dfgL.y;
	float Ems_V = 1.0 - Ess_V;
	float Ems_L = 1.0 - Ess_L;
	vec3 Favg = material.specularColorBlended + ( 1.0 - material.specularColorBlended ) * 0.047619;
	vec3 Fms = FssEss_V * FssEss_L * Favg / ( 1.0 - Ems_V * Ems_L * Favg + EPSILON );
	float compensationFactor = Ems_V * Ems_L;
	vec3 multiScatter = Fms * compensationFactor;
	return singleScatter + multiScatter;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX_Multiscatter( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnelDielectric, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceFresnelMetallic, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( geometryNormal, geometryViewDir, material.diffuseColor, material.specularF90, material.roughness, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Kl=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( material.iridescenceFresnelDielectric, material.iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = inverseTransformDirection( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,$l=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_CUBE_UV )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,jl=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ql=`#ifdef USE_LIGHT_PROBES_GRID
uniform highp sampler3D probesSH;
uniform vec3 probesMin;
uniform vec3 probesMax;
uniform vec3 probesResolution;
vec3 getLightProbeGridIrradiance( vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 resMinusOne = res - 1.0;
	vec3 probeSpacing = gridRange / resMinusOne;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.0, 1.0 );
	uvw = uvw * resMinusOne / res + 0.5 / res;
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,tc=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ec=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,nc=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ic=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,sc=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,rc=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ac=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,oc=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,lc=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,cc=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,hc=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,uc=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,dc=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,fc=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,pc=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,mc=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,gc=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,_c=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,xc=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,vc=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,yc=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Mc=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Sc=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,bc=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Tc=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ec=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ac=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,wc=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Cc=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Rc=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Pc=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ic=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Dc=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Lc=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			shadowCoord.z += shadowBias;
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				float radius = shadowRadius * texelSize.x;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float dp = ( shadowCameraNear * ( shadowCameraFar - viewSpaceZ ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp -= shadowBias;
			#else
				float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
				dp += shadowBias;
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			vec2 sample0 = vogelDiskSample( 0, 5, phi );
			vec2 sample1 = vogelDiskSample( 1, 5, phi );
			vec2 sample2 = vogelDiskSample( 2, 5, phi );
			vec2 sample3 = vogelDiskSample( 3, 5, phi );
			vec2 sample4 = vogelDiskSample( 4, 5, phi );
			shadow = (
				texture( shadowMap, vec4( bd3D + ( tangent * sample0.x + bitangent * sample0.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample1.x + bitangent * sample1.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample2.x + bitangent * sample2.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample3.x + bitangent * sample3.y ) * texelSize, dp ) ) +
				texture( shadowMap, vec4( bd3D + ( tangent * sample4.x + bitangent * sample4.y ) * texelSize, dp ) )
			) * 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Nc=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Uc=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Fc=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Oc=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Bc=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,zc=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,kc=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Vc=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Gc=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Hc=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Wc=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Xc=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,qc=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Yc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Zc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Jc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Kc=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,$c=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,jc=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Qc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,th=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,eh=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,nh=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ih=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,sh=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,rh=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,ah=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,oh=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,lh=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ch=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,hh=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,uh=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,dh=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,fh=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ph=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,mh=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,gh=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_h=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,xh=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,vh=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,yh=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mh=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Sh=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,bh=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Th=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Eh=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Ah=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,wh=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Ch=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Rh=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ph=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ft={alphahash_fragment:$3,alphahash_pars_fragment:j3,alphamap_fragment:Q3,alphamap_pars_fragment:tl,alphatest_fragment:el,alphatest_pars_fragment:nl,aomap_fragment:il,aomap_pars_fragment:sl,batching_pars_vertex:rl,batching_vertex:al,begin_vertex:ol,beginnormal_vertex:ll,bsdfs:cl,iridescence_fragment:hl,bumpmap_pars_fragment:ul,clipping_planes_fragment:dl,clipping_planes_pars_fragment:fl,clipping_planes_pars_vertex:pl,clipping_planes_vertex:ml,color_fragment:gl,color_pars_fragment:_l,color_pars_vertex:xl,color_vertex:vl,common:yl,cube_uv_reflection_fragment:Ml,defaultnormal_vertex:Sl,displacementmap_pars_vertex:bl,displacementmap_vertex:Tl,emissivemap_fragment:El,emissivemap_pars_fragment:Al,colorspace_fragment:wl,colorspace_pars_fragment:Cl,envmap_fragment:Rl,envmap_common_pars_fragment:Pl,envmap_pars_fragment:Il,envmap_pars_vertex:Dl,envmap_physical_pars_fragment:Hl,envmap_vertex:Ll,fog_vertex:Nl,fog_pars_vertex:Ul,fog_fragment:Fl,fog_pars_fragment:Ol,gradientmap_pars_fragment:Bl,lightmap_pars_fragment:zl,lights_lambert_fragment:kl,lights_lambert_pars_fragment:Vl,lights_pars_begin:Gl,lights_toon_fragment:Wl,lights_toon_pars_fragment:Xl,lights_phong_fragment:ql,lights_phong_pars_fragment:Yl,lights_physical_fragment:Zl,lights_physical_pars_fragment:Jl,lights_fragment_begin:Kl,lights_fragment_maps:$l,lights_fragment_end:jl,lightprobes_pars_fragment:Ql,logdepthbuf_fragment:tc,logdepthbuf_pars_fragment:ec,logdepthbuf_pars_vertex:nc,logdepthbuf_vertex:ic,map_fragment:sc,map_pars_fragment:rc,map_particle_fragment:ac,map_particle_pars_fragment:oc,metalnessmap_fragment:lc,metalnessmap_pars_fragment:cc,morphinstance_vertex:hc,morphcolor_vertex:uc,morphnormal_vertex:dc,morphtarget_pars_vertex:fc,morphtarget_vertex:pc,normal_fragment_begin:mc,normal_fragment_maps:gc,normal_pars_fragment:_c,normal_pars_vertex:xc,normal_vertex:vc,normalmap_pars_fragment:yc,clearcoat_normal_fragment_begin:Mc,clearcoat_normal_fragment_maps:Sc,clearcoat_pars_fragment:bc,iridescence_pars_fragment:Tc,opaque_fragment:Ec,packing:Ac,premultiplied_alpha_fragment:wc,project_vertex:Cc,dithering_fragment:Rc,dithering_pars_fragment:Pc,roughnessmap_fragment:Ic,roughnessmap_pars_fragment:Dc,shadowmap_pars_fragment:Lc,shadowmap_pars_vertex:Nc,shadowmap_vertex:Uc,shadowmask_pars_fragment:Fc,skinbase_vertex:Oc,skinning_pars_vertex:Bc,skinning_vertex:zc,skinnormal_vertex:kc,specularmap_fragment:Vc,specularmap_pars_fragment:Gc,tonemapping_fragment:Hc,tonemapping_pars_fragment:Wc,transmission_fragment:Xc,transmission_pars_fragment:qc,uv_pars_fragment:Yc,uv_pars_vertex:Zc,uv_vertex:Jc,worldpos_vertex:Kc,background_vert:$c,background_frag:jc,backgroundCube_vert:Qc,backgroundCube_frag:th,cube_vert:eh,cube_frag:nh,depth_vert:ih,depth_frag:sh,distance_vert:rh,distance_frag:ah,equirect_vert:oh,equirect_frag:lh,linedashed_vert:ch,linedashed_frag:hh,meshbasic_vert:uh,meshbasic_frag:dh,meshlambert_vert:fh,meshlambert_frag:ph,meshmatcap_vert:mh,meshmatcap_frag:gh,meshnormal_vert:_h,meshnormal_frag:xh,meshphong_vert:vh,meshphong_frag:yh,meshphysical_vert:Mh,meshphysical_frag:Sh,meshtoon_vert:bh,meshtoon_frag:Th,points_vert:Eh,points_frag:Ah,shadow_vert:wh,shadow_frag:Ch,sprite_vert:Rh,sprite_frag:Ph},ct={common:{diffuse:{value:new Xt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Rt},alphaMap:{value:null},alphaMapTransform:{value:new Rt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Rt}},envmap:{envMap:{value:null},envMapRotation:{value:new Rt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Rt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Rt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Rt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Rt},normalScale:{value:new It(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Rt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Rt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Rt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Rt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Xt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:null},probesMin:{value:new N},probesMax:{value:new N},probesResolution:{value:new N}},points:{diffuse:{value:new Xt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Rt},alphaTest:{value:0},uvTransform:{value:new Rt}},sprite:{diffuse:{value:new Xt(16777215)},opacity:{value:1},center:{value:new It(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Rt},alphaMap:{value:null},alphaMapTransform:{value:new Rt},alphaTest:{value:0}}},_1={basic:{uniforms:Pe([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.fog]),vertexShader:Ft.meshbasic_vert,fragmentShader:Ft.meshbasic_frag},lambert:{uniforms:Pe([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,ct.lights,{emissive:{value:new Xt(0)},envMapIntensity:{value:1}}]),vertexShader:Ft.meshlambert_vert,fragmentShader:Ft.meshlambert_frag},phong:{uniforms:Pe([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,ct.lights,{emissive:{value:new Xt(0)},specular:{value:new Xt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ft.meshphong_vert,fragmentShader:Ft.meshphong_frag},standard:{uniforms:Pe([ct.common,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.roughnessmap,ct.metalnessmap,ct.fog,ct.lights,{emissive:{value:new Xt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ft.meshphysical_vert,fragmentShader:Ft.meshphysical_frag},toon:{uniforms:Pe([ct.common,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.gradientmap,ct.fog,ct.lights,{emissive:{value:new Xt(0)}}]),vertexShader:Ft.meshtoon_vert,fragmentShader:Ft.meshtoon_frag},matcap:{uniforms:Pe([ct.common,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,{matcap:{value:null}}]),vertexShader:Ft.meshmatcap_vert,fragmentShader:Ft.meshmatcap_frag},points:{uniforms:Pe([ct.points,ct.fog]),vertexShader:Ft.points_vert,fragmentShader:Ft.points_frag},dashed:{uniforms:Pe([ct.common,ct.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ft.linedashed_vert,fragmentShader:Ft.linedashed_frag},depth:{uniforms:Pe([ct.common,ct.displacementmap]),vertexShader:Ft.depth_vert,fragmentShader:Ft.depth_frag},normal:{uniforms:Pe([ct.common,ct.bumpmap,ct.normalmap,ct.displacementmap,{opacity:{value:1}}]),vertexShader:Ft.meshnormal_vert,fragmentShader:Ft.meshnormal_frag},sprite:{uniforms:Pe([ct.sprite,ct.fog]),vertexShader:Ft.sprite_vert,fragmentShader:Ft.sprite_frag},background:{uniforms:{uvTransform:{value:new Rt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ft.background_vert,fragmentShader:Ft.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Rt}},vertexShader:Ft.backgroundCube_vert,fragmentShader:Ft.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ft.cube_vert,fragmentShader:Ft.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ft.equirect_vert,fragmentShader:Ft.equirect_frag},distance:{uniforms:Pe([ct.common,ct.displacementmap,{referencePosition:{value:new N},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ft.distance_vert,fragmentShader:Ft.distance_frag},shadow:{uniforms:Pe([ct.lights,ct.fog,{color:{value:new Xt(0)},opacity:{value:1}}]),vertexShader:Ft.shadow_vert,fragmentShader:Ft.shadow_frag}};_1.physical={uniforms:Pe([_1.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Rt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Rt},clearcoatNormalScale:{value:new It(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Rt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Rt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Rt},sheen:{value:0},sheenColor:{value:new Xt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Rt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Rt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Rt},transmissionSamplerSize:{value:new It},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Rt},attenuationDistance:{value:0},attenuationColor:{value:new Xt(0)},specularColor:{value:new Xt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Rt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Rt},anisotropyVector:{value:new It},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Rt}}]),vertexShader:Ft.meshphysical_vert,fragmentShader:Ft.meshphysical_frag};var Or={r:0,b:0,g:0},Ih=new he,_2=new Rt;_2.set(-1,0,0,0,1,0,0,0,1);function Dh(i,t,e,n,s,r){let a=new Xt(0),o=s===!0?0:1,l,c,u=null,f=0,h=null;function m(M){let b=M.isScene===!0?M.background:null;if(b&&b.isTexture){let T=M.backgroundBlurriness>0;b=t.get(b,T)}return b}function _(M){let b=!1,T=m(M);T===null?p(a,o):T&&T.isColor&&(p(T,1),b=!0);let R=i.xr.getEnvironmentBlendMode();R==="additive"?e.buffers.color.setClear(0,0,0,1,r):R==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||b)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(M,b){let T=m(b);T&&(T.isCubeTexture||T.mapping===Ai)?(c===void 0&&(c=new Oe(new Un(1,1,1),new De({name:"BackgroundCubeMaterial",uniforms:dn(_1.backgroundCube.uniforms),vertexShader:_1.backgroundCube.vertexShader,fragmentShader:_1.backgroundCube.fragmentShader,side:Le,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(R,E,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=T,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Ih.makeRotationFromEuler(b.backgroundRotation)).transpose(),T.isCubeTexture&&T.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(_2),c.material.toneMapped=Gt.getTransfer(T.colorSpace)!==Zt,(u!==T||f!==T.version||h!==i.toneMapping)&&(c.material.needsUpdate=!0,u=T,f=T.version,h=i.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null)):T&&T.isTexture&&(l===void 0&&(l=new Oe(new vi(2,2),new De({name:"BackgroundMaterial",uniforms:dn(_1.background.uniforms),vertexShader:_1.background.vertexShader,fragmentShader:_1.background.fragmentShader,side:E1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=T,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=Gt.getTransfer(T.colorSpace)!==Zt,T.matrixAutoUpdate===!0&&T.updateMatrix(),l.material.uniforms.uvTransform.value.copy(T.matrix),(u!==T||f!==T.version||h!==i.toneMapping)&&(l.material.needsUpdate=!0,u=T,f=T.version,h=i.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null))}function p(M,b){M.getRGB(Or,Qa(i)),e.buffers.color.setClear(Or.r,Or.g,Or.b,b,r)}function d(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return a},setClearColor:function(M,b=1){a.set(M),o=b,p(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(M){o=M,p(a,o)},render:_,addToRenderList:y,dispose:d}}function Lh(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=h(null),r=s,a=!1;function o(w,O,H,X,D){let B=!1,V=f(w,X,H,O);r!==V&&(r=V,c(r.object)),B=m(w,X,H,D),B&&_(w,X,H,D),D!==null&&t.update(D,i.ELEMENT_ARRAY_BUFFER),(B||a)&&(a=!1,T(w,O,H,X),D!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(D).buffer))}function l(){return i.createVertexArray()}function c(w){return i.bindVertexArray(w)}function u(w){return i.deleteVertexArray(w)}function f(w,O,H,X){let D=X.wireframe===!0,B=n[O.id];B===void 0&&(B={},n[O.id]=B);let V=w.isInstancedMesh===!0?w.id:0,K=B[V];K===void 0&&(K={},B[V]=K);let Q=K[H.id];Q===void 0&&(Q={},K[H.id]=Q);let it=Q[D];return it===void 0&&(it=h(l()),Q[D]=it),it}function h(w){let O=[],H=[],X=[];for(let D=0;D<e;D++)O[D]=0,H[D]=0,X[D]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:H,attributeDivisors:X,object:w,attributes:{},index:null}}function m(w,O,H,X){let D=r.attributes,B=O.attributes,V=0,K=H.getAttributes();for(let Q in K)if(K[Q].location>=0){let pt=D[Q],vt=B[Q];if(vt===void 0&&(Q==="instanceMatrix"&&w.instanceMatrix&&(vt=w.instanceMatrix),Q==="instanceColor"&&w.instanceColor&&(vt=w.instanceColor)),pt===void 0||pt.attribute!==vt||vt&&pt.data!==vt.data)return!0;V++}return r.attributesNum!==V||r.index!==X}function _(w,O,H,X){let D={},B=O.attributes,V=0,K=H.getAttributes();for(let Q in K)if(K[Q].location>=0){let pt=B[Q];pt===void 0&&(Q==="instanceMatrix"&&w.instanceMatrix&&(pt=w.instanceMatrix),Q==="instanceColor"&&w.instanceColor&&(pt=w.instanceColor));let vt={};vt.attribute=pt,pt&&pt.data&&(vt.data=pt.data),D[Q]=vt,V++}r.attributes=D,r.attributesNum=V,r.index=X}function y(){let w=r.newAttributes;for(let O=0,H=w.length;O<H;O++)w[O]=0}function p(w){d(w,0)}function d(w,O){let H=r.newAttributes,X=r.enabledAttributes,D=r.attributeDivisors;H[w]=1,X[w]===0&&(i.enableVertexAttribArray(w),X[w]=1),D[w]!==O&&(i.vertexAttribDivisor(w,O),D[w]=O)}function M(){let w=r.newAttributes,O=r.enabledAttributes;for(let H=0,X=O.length;H<X;H++)O[H]!==w[H]&&(i.disableVertexAttribArray(H),O[H]=0)}function b(w,O,H,X,D,B,V){V===!0?i.vertexAttribIPointer(w,O,H,D,B):i.vertexAttribPointer(w,O,H,X,D,B)}function T(w,O,H,X){y();let D=X.attributes,B=H.getAttributes(),V=O.defaultAttributeValues;for(let K in B){let Q=B[K];if(Q.location>=0){let it=D[K];if(it===void 0&&(K==="instanceMatrix"&&w.instanceMatrix&&(it=w.instanceMatrix),K==="instanceColor"&&w.instanceColor&&(it=w.instanceColor)),it!==void 0){let pt=it.normalized,vt=it.itemSize,Ht=t.get(it);if(Ht===void 0)continue;let Yt=Ht.buffer,Nt=Ht.type,J=Ht.bytesPerElement,dt=Nt===i.INT||Nt===i.UNSIGNED_INT||it.gpuType===Qs;if(it.isInterleavedBufferAttribute){let st=it.data,Et=st.stride,Pt=it.offset;if(st.isInstancedInterleavedBuffer){for(let wt=0;wt<Q.locationSize;wt++)d(Q.location+wt,st.meshPerAttribute);w.isInstancedMesh!==!0&&X._maxInstanceCount===void 0&&(X._maxInstanceCount=st.meshPerAttribute*st.count)}else for(let wt=0;wt<Q.locationSize;wt++)p(Q.location+wt);i.bindBuffer(i.ARRAY_BUFFER,Yt);for(let wt=0;wt<Q.locationSize;wt++)b(Q.location+wt,vt/Q.locationSize,Nt,pt,Et*J,(Pt+vt/Q.locationSize*wt)*J,dt)}else{if(it.isInstancedBufferAttribute){for(let st=0;st<Q.locationSize;st++)d(Q.location+st,it.meshPerAttribute);w.isInstancedMesh!==!0&&X._maxInstanceCount===void 0&&(X._maxInstanceCount=it.meshPerAttribute*it.count)}else for(let st=0;st<Q.locationSize;st++)p(Q.location+st);i.bindBuffer(i.ARRAY_BUFFER,Yt);for(let st=0;st<Q.locationSize;st++)b(Q.location+st,vt/Q.locationSize,Nt,pt,vt*J,vt/Q.locationSize*st*J,dt)}}else if(V!==void 0){let pt=V[K];if(pt!==void 0)switch(pt.length){case 2:i.vertexAttrib2fv(Q.location,pt);break;case 3:i.vertexAttrib3fv(Q.location,pt);break;case 4:i.vertexAttrib4fv(Q.location,pt);break;default:i.vertexAttrib1fv(Q.location,pt)}}}}M()}function R(){A();for(let w in n){let O=n[w];for(let H in O){let X=O[H];for(let D in X){let B=X[D];for(let V in B)u(B[V].object),delete B[V];delete X[D]}}delete n[w]}}function E(w){if(n[w.id]===void 0)return;let O=n[w.id];for(let H in O){let X=O[H];for(let D in X){let B=X[D];for(let V in B)u(B[V].object),delete B[V];delete X[D]}}delete n[w.id]}function I(w){for(let O in n){let H=n[O];for(let X in H){let D=H[X];if(D[w.id]===void 0)continue;let B=D[w.id];for(let V in B)u(B[V].object),delete B[V];delete D[w.id]}}}function x(w){for(let O in n){let H=n[O],X=w.isInstancedMesh===!0?w.id:0,D=H[X];if(D!==void 0){for(let B in D){let V=D[B];for(let K in V)u(V[K].object),delete V[K];delete D[B]}delete H[X],Object.keys(H).length===0&&delete n[O]}}}function A(){U(),a=!0,r!==s&&(r=s,c(r.object))}function U(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:A,resetDefaultState:U,dispose:R,releaseStatesOfGeometry:E,releaseStatesOfObject:x,releaseStatesOfProgram:I,initAttributes:y,enableAttribute:p,disableUnusedAttributes:M}}function Nh(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,u){u!==0&&(i.drawArraysInstanced(n,l,c,u),e.update(c,n,u))}function o(l,c,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,u);let h=0;for(let m=0;m<u;m++)h+=c[m];e.update(h,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Uh(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let I=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(I.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(I){return!(I!==Qe&&n.convert(I)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(I){let x=I===m1&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(I!==Ze&&n.convert(I)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&I!==o1&&!x)}function l(I){if(I==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";I="mediump"}return I==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",u=l(c);u!==c&&(Tt("WebGLRenderer:",c,"not supported, using",u,"instead."),c=u);let f=e.logarithmicDepthBuffer===!0,h=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control");e.reversedDepthBuffer===!0&&h===!1&&Tt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.");let m=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),d=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),b=i.getParameter(i.MAX_VARYING_VECTORS),T=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=i.getParameter(i.MAX_SAMPLES),E=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:h,maxTextures:m,maxVertexTextures:_,maxTextureSize:y,maxCubemapSize:p,maxAttributes:d,maxVertexUniforms:M,maxVaryings:b,maxFragmentUniforms:T,maxSamples:R,samples:E}}function Fh(i){let t=this,e=null,n=0,s=!1,r=!1,a=new $e,o=new Rt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(f,h){let m=f.length!==0||h||n!==0||s;return s=h,n=f.length,m},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,h){e=u(f,h,0)},this.setState=function(f,h,m){let _=f.clippingPlanes,y=f.clipIntersection,p=f.clipShadows,d=i.get(f);if(!s||_===null||_.length===0||r&&!p)r?u(null):c();else{let M=r?0:n,b=M*4,T=d.clippingState||null;l.value=T,T=u(_,h,b,m);for(let R=0;R!==b;++R)T[R]=e[R];d.clippingState=T,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(f,h,m,_){let y=f!==null?f.length:0,p=null;if(y!==0){if(p=l.value,_!==!0||p===null){let d=m+y*4,M=h.matrixWorldInverse;o.getNormalMatrix(M),(p===null||p.length<d)&&(p=new Float32Array(d));for(let b=0,T=m;b!==y;++b,T+=4)a.copy(f[b]).applyMatrix4(M,o),a.normal.toArray(p,T),p[T+3]=a.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,p}}var Q1=4,Z0=[.125,.215,.35,.446,.526,.582],fn=20,Oh=256,Ni=new Si,J0=new Xt,io=null,so=0,ro=0,ao=!1,Bh=new N,zr=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._sizeLods=[],this._sigmas=[],this._lodMeshes=[],this._backgroundBox=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=Bh}=r;io=this._renderer.getRenderTarget(),so=this._renderer.getActiveCubeFace(),ro=this._renderer.getActiveMipmapLevel(),ao=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(a);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(t,n,s,l,o),e>0&&this._blur(l,0,0,e),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=j0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=$0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._backgroundBox!==null&&(this._backgroundBox.geometry.dispose(),this._backgroundBox.material.dispose())}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodMeshes.length;t++)this._lodMeshes[t].geometry.dispose()}_cleanup(t){this._renderer.setRenderTarget(io,so,ro),this._renderer.xr.enabled=ao,t.scissorTest=!1,Gn(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===J1||t.mapping===un?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),io=this._renderer.getRenderTarget(),so=this._renderer.getActiveCubeFace(),ro=this._renderer.getActiveMipmapLevel(),ao=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Te,minFilter:Te,generateMipmaps:!1,type:m1,format:Qe,colorSpace:ei,depthBuffer:!1},s=K0(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=K0(t,e,n);let{_lodMax:r}=this;({lodMeshes:this._lodMeshes,sizeLods:this._sizeLods,sigmas:this._sigmas}=zh(r)),this._blurMaterial=Vh(r,t,e),this._ggxMaterial=kh(r,t,e)}return s}_compileMaterial(t){let e=new Oe(new Fe,t);this._renderer.compile(e,Ni)}_sceneToCubeUV(t,e,n,s,r){let l=new Re(90,1,e,n),c=[1,-1,1,1,1,1],u=[1,1,1,-1,-1,-1],f=this._renderer,h=f.autoClear,m=f.toneMapping;f.getClearColor(J0),f.toneMapping=r1,f.autoClear=!1,f.state.buffers.depth.getReversed()&&(f.setRenderTarget(s),f.clearDepth(),f.setRenderTarget(null)),this._backgroundBox===null&&(this._backgroundBox=new Oe(new Un,new cn({name:"PMREM.Background",side:Le,depthWrite:!1,depthTest:!1})));let y=this._backgroundBox,p=y.material,d=!1,M=t.background;M?M.isColor&&(p.color.copy(M),t.background=null,d=!0):(p.color.copy(J0),d=!0);for(let b=0;b<6;b++){let T=b%3;T===0?(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+u[b],r.y,r.z)):T===1?(l.up.set(0,0,c[b]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+u[b],r.z)):(l.up.set(0,c[b],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+u[b]));let R=this._cubeSize;Gn(s,T*R,b>2?R:0,R,R),f.setRenderTarget(s),d&&f.render(y,l),f.render(t,l)}f.toneMapping=m,f.autoClear=h,t.background=M}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===J1||t.mapping===un;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=j0()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=$0());let r=s?this._cubemapMaterial:this._equirectMaterial,a=this._lodMeshes[0];a.material=r;let o=r.uniforms;o.envMap.value=t;let l=this._cubeSize;Gn(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Ni)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodMeshes.length;for(let r=1;r<s;r++)this._applyGGXFilter(t,r-1,r);e.autoClear=n}_applyGGXFilter(t,e,n){let s=this._renderer,r=this._pingPongRenderTarget,a=this._ggxMaterial,o=this._lodMeshes[n];o.material=a;let l=a.uniforms,c=n/(this._lodMeshes.length-1),u=e/(this._lodMeshes.length-1),f=Math.sqrt(c*c-u*u),h=0+c*1.25,m=f*h,{_lodMax:_}=this,y=this._sizeLods[n],p=3*y*(n>_-Q1?n-_+Q1:0),d=4*(this._cubeSize-y);l.envMap.value=t.texture,l.roughness.value=m,l.mipInt.value=_-e,Gn(r,p,d,3*y,2*y),s.setRenderTarget(r),s.render(o,Ni),l.envMap.value=r.texture,l.roughness.value=0,l.mipInt.value=_-n,Gn(t,p,d,3*y,2*y),s.setRenderTarget(t),s.render(o,Ni)}_blur(t,e,n,s,r){let a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&At("blur direction must be either latitudinal or longitudinal!");let u=3,f=this._lodMeshes[s];f.material=c;let h=c.uniforms,m=this._sizeLods[n]-1,_=isFinite(r)?Math.PI/(2*m):2*Math.PI/(2*fn-1),y=r/_,p=isFinite(r)?1+Math.floor(u*y):fn;p>fn&&Tt(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${fn}`);let d=[],M=0;for(let I=0;I<fn;++I){let x=I/y,A=Math.exp(-x*x/2);d.push(A),I===0?M+=A:I<p&&(M+=2*A)}for(let I=0;I<d.length;I++)d[I]=d[I]/M;h.envMap.value=t.texture,h.samples.value=p,h.weights.value=d,h.latitudinal.value=a==="latitudinal",o&&(h.poleAxis.value=o);let{_lodMax:b}=this;h.dTheta.value=_,h.mipInt.value=b-n;let T=this._sizeLods[s],R=3*T*(s>b-Q1?s-b+Q1:0),E=4*(this._cubeSize-T);Gn(e,R,E,3*T,2*T),l.setRenderTarget(e),l.render(f,Ni)}};function zh(i){let t=[],e=[],n=[],s=i,r=i-Q1+1+Z0.length;for(let a=0;a<r;a++){let o=Math.pow(2,s);t.push(o);let l=1/o;a>i-Q1?l=Z0[a-i+Q1-1]:a===0&&(l=0),e.push(l);let c=1/(o-2),u=-c,f=1+c,h=[u,u,f,u,f,f,u,u,f,f,u,f],m=6,_=6,y=3,p=2,d=1,M=new Float32Array(y*_*m),b=new Float32Array(p*_*m),T=new Float32Array(d*_*m);for(let E=0;E<m;E++){let I=E%3*2/3-1,x=E>2?0:-1,A=[I,x,0,I+2/3,x,0,I+2/3,x+1,0,I,x,0,I+2/3,x+1,0,I,x+1,0];M.set(A,y*_*E),b.set(h,p*_*E);let U=[E,E,E,E,E,E];T.set(U,d*_*E)}let R=new Fe;R.setAttribute("position",new We(M,y)),R.setAttribute("uv",new We(b,p)),R.setAttribute("faceIndex",new We(T,d)),n.push(new Oe(R,null)),s>Q1&&s--}return{lodMeshes:n,sizeLods:t,sigmas:e}}function K0(i,t,e){let n=new qe(i,t,e);return n.texture.mapping=Ai,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Gn(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function kh(i,t,e){return new De({name:"PMREMGGXConvolution",defines:{GGX_SAMPLES:Oh,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},roughness:{value:0},mipInt:{value:0}},vertexShader:Gr(),fragmentShader:`

			precision highp float;
			precision highp int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform float roughness;
			uniform float mipInt;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			#define PI 3.14159265359

			// Van der Corput radical inverse
			float radicalInverse_VdC(uint bits) {
				bits = (bits << 16u) | (bits >> 16u);
				bits = ((bits & 0x55555555u) << 1u) | ((bits & 0xAAAAAAAAu) >> 1u);
				bits = ((bits & 0x33333333u) << 2u) | ((bits & 0xCCCCCCCCu) >> 2u);
				bits = ((bits & 0x0F0F0F0Fu) << 4u) | ((bits & 0xF0F0F0F0u) >> 4u);
				bits = ((bits & 0x00FF00FFu) << 8u) | ((bits & 0xFF00FF00u) >> 8u);
				return float(bits) * 2.3283064365386963e-10; // / 0x100000000
			}

			// Hammersley sequence
			vec2 hammersley(uint i, uint N) {
				return vec2(float(i) / float(N), radicalInverse_VdC(i));
			}

			// GGX VNDF importance sampling (Eric Heitz 2018)
			// "Sampling the GGX Distribution of Visible Normals"
			// https://jcgt.org/published/0007/04/01/
			vec3 importanceSampleGGX_VNDF(vec2 Xi, vec3 V, float roughness) {
				float alpha = roughness * roughness;

				// Section 4.1: Orthonormal basis
				vec3 T1 = vec3(1.0, 0.0, 0.0);
				vec3 T2 = cross(V, T1);

				// Section 4.2: Parameterization of projected area
				float r = sqrt(Xi.x);
				float phi = 2.0 * PI * Xi.y;
				float t1 = r * cos(phi);
				float t2 = r * sin(phi);
				float s = 0.5 * (1.0 + V.z);
				t2 = (1.0 - s) * sqrt(1.0 - t1 * t1) + s * t2;

				// Section 4.3: Reprojection onto hemisphere
				vec3 Nh = t1 * T1 + t2 * T2 + sqrt(max(0.0, 1.0 - t1 * t1 - t2 * t2)) * V;

				// Section 3.4: Transform back to ellipsoid configuration
				return normalize(vec3(alpha * Nh.x, alpha * Nh.y, max(0.0, Nh.z)));
			}

			void main() {
				vec3 N = normalize(vOutputDirection);
				vec3 V = N; // Assume view direction equals normal for pre-filtering

				vec3 prefilteredColor = vec3(0.0);
				float totalWeight = 0.0;

				// For very low roughness, just sample the environment directly
				if (roughness < 0.001) {
					gl_FragColor = vec4(bilinearCubeUV(envMap, N, mipInt), 1.0);
					return;
				}

				// Tangent space basis for VNDF sampling
				vec3 up = abs(N.z) < 0.999 ? vec3(0.0, 0.0, 1.0) : vec3(1.0, 0.0, 0.0);
				vec3 tangent = normalize(cross(up, N));
				vec3 bitangent = cross(N, tangent);

				for(uint i = 0u; i < uint(GGX_SAMPLES); i++) {
					vec2 Xi = hammersley(i, uint(GGX_SAMPLES));

					// For PMREM, V = N, so in tangent space V is always (0, 0, 1)
					vec3 H_tangent = importanceSampleGGX_VNDF(Xi, vec3(0.0, 0.0, 1.0), roughness);

					// Transform H back to world space
					vec3 H = normalize(tangent * H_tangent.x + bitangent * H_tangent.y + N * H_tangent.z);
					vec3 L = normalize(2.0 * dot(V, H) * H - V);

					float NdotL = max(dot(N, L), 0.0);

					if(NdotL > 0.0) {
						// Sample environment at fixed mip level
						// VNDF importance sampling handles the distribution filtering
						vec3 sampleColor = bilinearCubeUV(envMap, L, mipInt);

						// Weight by NdotL for the split-sum approximation
						// VNDF PDF naturally accounts for the visible microfacet distribution
						prefilteredColor += sampleColor * NdotL;
						totalWeight += NdotL;
					}
				}

				if (totalWeight > 0.0) {
					prefilteredColor = prefilteredColor / totalWeight;
				}

				gl_FragColor = vec4(prefilteredColor, 1.0);
			}
		`,blending:p1,depthTest:!1,depthWrite:!1})}function Vh(i,t,e){let n=new Float32Array(fn),s=new N(0,1,0);return new De({name:"SphericalGaussianBlur",defines:{n:fn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Gr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:p1,depthTest:!1,depthWrite:!1})}function $0(){return new De({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Gr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:p1,depthTest:!1,depthWrite:!1})}function j0(){return new De({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Gr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:p1,depthTest:!1,depthWrite:!1})}function Gr(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}var kr=class extends qe{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new fi(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Un(5,5,5),r=new De({name:"CubemapFromEquirect",uniforms:dn(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Le,blending:p1});r.uniforms.tEquirect.value=e;let a=new Oe(s,r),o=e.minFilter;return e.minFilter===K1&&(e.minFilter=Te),new Zs(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}};function Gh(i){let t=new WeakMap,e=new WeakMap,n=null;function s(h,m=!1){return h==null?null:m?a(h):r(h)}function r(h){if(h&&h.isTexture){let m=h.mapping;if(m===Ks||m===$s)if(t.has(h)){let _=t.get(h).texture;return o(_,h.mapping)}else{let _=h.image;if(_&&_.height>0){let y=new kr(_.height);return y.fromEquirectangularTexture(i,h),t.set(h,y),h.addEventListener("dispose",c),o(y.texture,h.mapping)}else return null}}return h}function a(h){if(h&&h.isTexture){let m=h.mapping,_=m===Ks||m===$s,y=m===J1||m===un;if(_||y){let p=e.get(h),d=p!==void 0?p.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==d)return n===null&&(n=new zr(i)),p=_?n.fromEquirectangular(h,p):n.fromCubemap(h,p),p.texture.pmremVersion=h.pmremVersion,e.set(h,p),p.texture;if(p!==void 0)return p.texture;{let M=h.image;return _&&M&&M.height>0||y&&M&&l(M)?(n===null&&(n=new zr(i)),p=_?n.fromEquirectangular(h):n.fromCubemap(h),p.texture.pmremVersion=h.pmremVersion,e.set(h,p),h.addEventListener("dispose",u),p.texture):null}}}return h}function o(h,m){return m===Ks?h.mapping=J1:m===$s&&(h.mapping=un),h}function l(h){let m=0,_=6;for(let y=0;y<_;y++)h[y]!==void 0&&m++;return m===_}function c(h){let m=h.target;m.removeEventListener("dispose",c);let _=t.get(m);_!==void 0&&(t.delete(m),_.dispose())}function u(h){let m=h.target;m.removeEventListener("dispose",u);let _=e.get(m);_!==void 0&&(e.delete(m),_.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function Hh(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Es("WebGLRenderer: "+n+" extension not supported."),s}}}function Wh(i,t,e,n){let s={},r=new WeakMap;function a(f){let h=f.target;h.index!==null&&t.remove(h.index);for(let _ in h.attributes)t.remove(h.attributes[_]);h.removeEventListener("dispose",a),delete s[h.id];let m=r.get(h);m&&(t.remove(m),r.delete(h)),n.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,e.memory.geometries--}function o(f,h){return s[h.id]===!0||(h.addEventListener("dispose",a),s[h.id]=!0,e.memory.geometries++),h}function l(f){let h=f.attributes;for(let m in h)t.update(h[m],i.ARRAY_BUFFER)}function c(f){let h=[],m=f.index,_=f.attributes.position,y=0;if(_===void 0)return;if(m!==null){let M=m.array;y=m.version;for(let b=0,T=M.length;b<T;b+=3){let R=M[b+0],E=M[b+1],I=M[b+2];h.push(R,E,E,I,I,R)}}else{let M=_.array;y=_.version;for(let b=0,T=M.length/3-1;b<T;b+=3){let R=b+0,E=b+1,I=b+2;h.push(R,E,E,I,I,R)}}let p=new(_.count>=65535?ci:li)(h,1);p.version=y;let d=r.get(f);d&&t.remove(d),r.set(f,p)}function u(f){let h=r.get(f);if(h){let m=f.index;m!==null&&h.version<m.version&&c(f)}else c(f);return r.get(f)}return{get:o,update:l,getWireframeAttribute:u}}function Xh(i,t,e){let n;function s(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function l(f,h){i.drawElements(n,h,r,f*a),e.update(h,n,1)}function c(f,h,m){m!==0&&(i.drawElementsInstanced(n,h,r,f*a,m),e.update(h,n,m))}function u(f,h,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,r,f,0,m);let y=0;for(let p=0;p<m;p++)y+=h[p];e.update(y,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=u}function qh(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:At("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Yh(i,t,e){let n=new WeakMap,s=new ue;function r(a,o,l){let c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=u!==void 0?u.length:0,h=n.get(o);if(h===void 0||h.count!==f){let A=function(){I.dispose(),n.delete(o),o.removeEventListener("dispose",A)};h!==void 0&&h.texture.dispose();let m=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],d=o.morphAttributes.normal||[],M=o.morphAttributes.color||[],b=0;m===!0&&(b=1),_===!0&&(b=2),y===!0&&(b=3);let T=o.attributes.position.count*b,R=1;T>t.maxTextureSize&&(R=Math.ceil(T/t.maxTextureSize),T=t.maxTextureSize);let E=new Float32Array(T*R*4*f),I=new ri(E,T,R,f);I.type=o1,I.needsUpdate=!0;let x=b*4;for(let U=0;U<f;U++){let w=p[U],O=d[U],H=M[U],X=T*R*4*U;for(let D=0;D<w.count;D++){let B=D*x;m===!0&&(s.fromBufferAttribute(w,D),E[X+B+0]=s.x,E[X+B+1]=s.y,E[X+B+2]=s.z,E[X+B+3]=0),_===!0&&(s.fromBufferAttribute(O,D),E[X+B+4]=s.x,E[X+B+5]=s.y,E[X+B+6]=s.z,E[X+B+7]=0),y===!0&&(s.fromBufferAttribute(H,D),E[X+B+8]=s.x,E[X+B+9]=s.y,E[X+B+10]=s.z,E[X+B+11]=H.itemSize===4?s.w:1)}}h={count:f,texture:I,size:new It(T,R)},n.set(o,h),o.addEventListener("dispose",A)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let m=0;for(let y=0;y<c.length;y++)m+=c[y];let _=o.morphTargetsRelative?1:1-m;l.getUniforms().setValue(i,"morphTargetBaseInfluence",_),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",h.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:r}}function Zh(i,t,e,n,s){let r=new WeakMap;function a(c){let u=s.render.frame,f=c.geometry,h=t.get(c,f);if(r.get(h)!==u&&(t.update(h),r.set(h,u)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==u&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,u))),c.isSkinnedMesh){let m=c.skeleton;r.get(m)!==u&&(m.update(),r.set(m,u))}return h}function o(){r=new WeakMap}function l(c){let u=c.target;u.removeEventListener("dispose",l),n.releaseStatesOfObject(u),e.remove(u.instanceMatrix),u.instanceColor!==null&&e.remove(u.instanceColor)}return{update:a,dispose:o}}var Jh={[La]:"LINEAR_TONE_MAPPING",[Na]:"REINHARD_TONE_MAPPING",[Ua]:"CINEON_TONE_MAPPING",[Fa]:"ACES_FILMIC_TONE_MAPPING",[Ba]:"AGX_TONE_MAPPING",[za]:"NEUTRAL_TONE_MAPPING",[Oa]:"CUSTOM_TONE_MAPPING"};function Kh(i,t,e,n,s){let r=new qe(t,e,{type:i,depthBuffer:n,stencilBuffer:s,depthTexture:n?new w1(t,e):void 0}),a=new qe(t,e,{type:m1,depthBuffer:!1,stencilBuffer:!1}),o=new Fe;o.setAttribute("position",new be([-1,3,0,-1,-1,0,3,-1,0],3)),o.setAttribute("uv",new be([0,2,0,0,2,0],2));let l=new Us({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),c=new Oe(o,l),u=new Si(-1,1,1,-1,0,1),f=null,h=null,m=!1,_,y=null,p=[],d=!1;this.setSize=function(M,b){r.setSize(M,b),a.setSize(M,b);for(let T=0;T<p.length;T++){let R=p[T];R.setSize&&R.setSize(M,b)}},this.setEffects=function(M){p=M,d=p.length>0&&p[0].isRenderPass===!0;let b=r.width,T=r.height;for(let R=0;R<p.length;R++){let E=p[R];E.setSize&&E.setSize(b,T)}},this.begin=function(M,b){if(m||M.toneMapping===r1&&p.length===0)return!1;if(y=b,b!==null){let T=b.width,R=b.height;(r.width!==T||r.height!==R)&&this.setSize(T,R)}return d===!1&&M.setRenderTarget(r),_=M.toneMapping,M.toneMapping=r1,!0},this.hasRenderPass=function(){return d},this.end=function(M,b){M.toneMapping=_,m=!0;let T=r,R=a;for(let E=0;E<p.length;E++){let I=p[E];if(I.enabled!==!1&&(I.render(M,R,T,b),I.needsSwap!==!1)){let x=T;T=R,R=x}}if(f!==M.outputColorSpace||h!==M.toneMapping){f=M.outputColorSpace,h=M.toneMapping,l.defines={},Gt.getTransfer(f)===Zt&&(l.defines.SRGB_TRANSFER="");let E=Jh[h];E&&(l.defines[E]=""),l.needsUpdate=!0}l.uniforms.tDiffuse.value=T.texture,M.setRenderTarget(y),M.render(c,u),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){r.depthTexture&&r.depthTexture.dispose(),r.dispose(),a.dispose(),o.dispose(),l.dispose()}}var x2=new Ne,co=new w1(1,1),v2=new ri,y2=new Cs,M2=new fi,Q0=[],t2=[],e2=new Float32Array(16),n2=new Float32Array(9),i2=new Float32Array(4);function Wn(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Q0[s];if(r===void 0&&(r=new Float32Array(s),Q0[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function xe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function ve(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function Hr(i,t){let e=t2[t];e===void 0&&(e=new Int32Array(t),t2[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function $h(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function jh(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(xe(e,t))return;i.uniform2fv(this.addr,t),ve(e,t)}}function Qh(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(xe(e,t))return;i.uniform3fv(this.addr,t),ve(e,t)}}function tu(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(xe(e,t))return;i.uniform4fv(this.addr,t),ve(e,t)}}function eu(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(xe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),ve(e,t)}else{if(xe(e,n))return;i2.set(n),i.uniformMatrix2fv(this.addr,!1,i2),ve(e,n)}}function nu(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(xe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),ve(e,t)}else{if(xe(e,n))return;n2.set(n),i.uniformMatrix3fv(this.addr,!1,n2),ve(e,n)}}function iu(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(xe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),ve(e,t)}else{if(xe(e,n))return;e2.set(n),i.uniformMatrix4fv(this.addr,!1,e2),ve(e,n)}}function su(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function ru(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(xe(e,t))return;i.uniform2iv(this.addr,t),ve(e,t)}}function au(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(xe(e,t))return;i.uniform3iv(this.addr,t),ve(e,t)}}function ou(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(xe(e,t))return;i.uniform4iv(this.addr,t),ve(e,t)}}function lu(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function cu(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(xe(e,t))return;i.uniform2uiv(this.addr,t),ve(e,t)}}function hu(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(xe(e,t))return;i.uniform3uiv(this.addr,t),ve(e,t)}}function uu(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(xe(e,t))return;i.uniform4uiv(this.addr,t),ve(e,t)}}function du(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(co.compareFunction=e.isReversedDepthBuffer()?Fr:Ur,r=co):r=x2,e.setTexture2D(t||r,s)}function fu(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||y2,s)}function pu(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||M2,s)}function mu(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||v2,s)}function gu(i){switch(i){case 5126:return $h;case 35664:return jh;case 35665:return Qh;case 35666:return tu;case 35674:return eu;case 35675:return nu;case 35676:return iu;case 5124:case 35670:return su;case 35667:case 35671:return ru;case 35668:case 35672:return au;case 35669:case 35673:return ou;case 5125:return lu;case 36294:return cu;case 36295:return hu;case 36296:return uu;case 35678:case 36198:case 36298:case 36306:case 35682:return du;case 35679:case 36299:case 36307:return fu;case 35680:case 36300:case 36308:case 36293:return pu;case 36289:case 36303:case 36311:case 36292:return mu}}function _u(i,t){i.uniform1fv(this.addr,t)}function xu(i,t){let e=Wn(t,this.size,2);i.uniform2fv(this.addr,e)}function vu(i,t){let e=Wn(t,this.size,3);i.uniform3fv(this.addr,e)}function yu(i,t){let e=Wn(t,this.size,4);i.uniform4fv(this.addr,e)}function Mu(i,t){let e=Wn(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Su(i,t){let e=Wn(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function bu(i,t){let e=Wn(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Tu(i,t){i.uniform1iv(this.addr,t)}function Eu(i,t){i.uniform2iv(this.addr,t)}function Au(i,t){i.uniform3iv(this.addr,t)}function wu(i,t){i.uniform4iv(this.addr,t)}function Cu(i,t){i.uniform1uiv(this.addr,t)}function Ru(i,t){i.uniform2uiv(this.addr,t)}function Pu(i,t){i.uniform3uiv(this.addr,t)}function Iu(i,t){i.uniform4uiv(this.addr,t)}function Du(i,t,e){let n=this.cache,s=t.length,r=Hr(e,s);xe(n,r)||(i.uniform1iv(this.addr,r),ve(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=co:a=x2;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function Lu(i,t,e){let n=this.cache,s=t.length,r=Hr(e,s);xe(n,r)||(i.uniform1iv(this.addr,r),ve(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||y2,r[a])}function Nu(i,t,e){let n=this.cache,s=t.length,r=Hr(e,s);xe(n,r)||(i.uniform1iv(this.addr,r),ve(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||M2,r[a])}function Uu(i,t,e){let n=this.cache,s=t.length,r=Hr(e,s);xe(n,r)||(i.uniform1iv(this.addr,r),ve(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||v2,r[a])}function Fu(i){switch(i){case 5126:return _u;case 35664:return xu;case 35665:return vu;case 35666:return yu;case 35674:return Mu;case 35675:return Su;case 35676:return bu;case 5124:case 35670:return Tu;case 35667:case 35671:return Eu;case 35668:case 35672:return Au;case 35669:case 35673:return wu;case 5125:return Cu;case 36294:return Ru;case 36295:return Pu;case 36296:return Iu;case 35678:case 36198:case 36298:case 36306:case 35682:return Du;case 35679:case 36299:case 36307:return Lu;case 35680:case 36300:case 36308:case 36293:return Nu;case 36289:case 36303:case 36311:case 36292:return Uu}}var ho=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=gu(e.type)}},uo=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Fu(e.type)}},fo=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},oo=/(\w+)(\])?(\[|\.)?/g;function s2(i,t){i.seq.push(t),i.map[t.id]=t}function Ou(i,t,e){let n=i.name,s=n.length;for(oo.lastIndex=0;;){let r=oo.exec(n),a=oo.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){s2(e,c===void 0?new ho(o,i,t):new uo(o,i,t));break}else{let f=e.map[o];f===void 0&&(f=new fo(o),s2(e,f)),e=f}}}var Hn=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Ou(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function r2(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Bu=37297,zu=0;function ku(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var a2=new Rt;function Vu(i){Gt._getMatrix(a2,Gt.workingColorSpace,i);let t=`mat3( ${a2.elements.map(e=>e.toFixed(4))} )`;switch(Gt.getTransfer(i)){case ni:return[t,"LinearTransferOETF"];case Zt:return[t,"sRGBTransferOETF"];default:return Tt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function o2(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+ku(i.getShaderSource(t),o)}else return r}function Gu(i,t){let e=Vu(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}var Hu={[La]:"Linear",[Na]:"Reinhard",[Ua]:"Cineon",[Fa]:"ACESFilmic",[Ba]:"AgX",[za]:"Neutral",[Oa]:"Custom"};function Wu(i,t){let e=Hu[t];return e===void 0?(Tt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Br=new N;function Xu(){Gt.getLuminanceCoefficients(Br);let i=Br.x.toFixed(4),t=Br.y.toFixed(4),e=Br.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function qu(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Fi).join(`
`)}function Yu(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Zu(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Fi(i){return i!==""}function l2(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function c2(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Ju=/^[ \t]*#include +<([\w\d./]+)>/gm;function po(i){return i.replace(Ju,$u)}var Ku=new Map;function $u(i,t){let e=Ft[t];if(e===void 0){let n=Ku.get(t);if(n!==void 0)e=Ft[n],Tt('WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return po(e)}var ju=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function h2(i){return i.replace(ju,Qu)}function Qu(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function u2(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var t5={[Ti]:"SHADOWMAP_TYPE_PCF",[Bn]:"SHADOWMAP_TYPE_VSM"};function e5(i){return t5[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var n5={[J1]:"ENVMAP_TYPE_CUBE",[un]:"ENVMAP_TYPE_CUBE",[Ai]:"ENVMAP_TYPE_CUBE_UV"};function i5(i){return i.envMap===!1?"ENVMAP_TYPE_CUBE":n5[i.envMapMode]||"ENVMAP_TYPE_CUBE"}var s5={[un]:"ENVMAP_MODE_REFRACTION"};function r5(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":s5[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var a5={[Da]:"ENVMAP_BLENDING_MULTIPLY",[A0]:"ENVMAP_BLENDING_MIX",[w0]:"ENVMAP_BLENDING_ADD"};function o5(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":a5[i.combine]||"ENVMAP_BLENDING_NONE"}function l5(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function c5(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=e5(e),c=i5(e),u=r5(e),f=o5(e),h=l5(e),m=qu(e),_=Yu(r),y=s.createProgram(),p,d,M=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(Fi).join(`
`),p.length>0&&(p+=`
`),d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_].filter(Fi).join(`
`),d.length>0&&(d+=`
`)):(p=[u2(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Fi).join(`
`),d=[u2(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,_,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+u:"",e.envMap?"#define "+f:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.numLightProbeGrids>0?"#define USE_LIGHT_PROBES_GRID":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==r1?"#define TONE_MAPPING":"",e.toneMapping!==r1?Ft.tonemapping_pars_fragment:"",e.toneMapping!==r1?Wu("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ft.colorspace_pars_fragment,Gu("linearToOutputTexel",e.outputColorSpace),Xu(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Fi).join(`
`)),a=po(a),a=l2(a,e),a=c2(a,e),o=po(o),o=l2(o,e),o=c2(o,e),a=h2(a),o=h2(o),e.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,p=[m,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,d=["#define varying in",e.glslVersion===Ja?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ja?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+d);let b=M+p+a,T=M+d+o,R=r2(s,s.VERTEX_SHADER,b),E=r2(s,s.FRAGMENT_SHADER,T);s.attachShader(y,R),s.attachShader(y,E),e.index0AttributeName!==void 0?s.bindAttribLocation(y,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(y,0,"position"),s.linkProgram(y);function I(w){if(i.debug.checkShaderErrors){let O=s.getProgramInfoLog(y)||"",H=s.getShaderInfoLog(R)||"",X=s.getShaderInfoLog(E)||"",D=O.trim(),B=H.trim(),V=X.trim(),K=!0,Q=!0;if(s.getProgramParameter(y,s.LINK_STATUS)===!1)if(K=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,y,R,E);else{let it=o2(s,R,"vertex"),pt=o2(s,E,"fragment");At("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(y,s.VALIDATE_STATUS)+`

Material Name: `+w.name+`
Material Type: `+w.type+`

Program Info Log: `+D+`
`+it+`
`+pt)}else D!==""?Tt("WebGLProgram: Program Info Log:",D):(B===""||V==="")&&(Q=!1);Q&&(w.diagnostics={runnable:K,programLog:D,vertexShader:{log:B,prefix:p},fragmentShader:{log:V,prefix:d}})}s.deleteShader(R),s.deleteShader(E),x=new Hn(s,y),A=Zu(s,y)}let x;this.getUniforms=function(){return x===void 0&&I(this),x};let A;this.getAttributes=function(){return A===void 0&&I(this),A};let U=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return U===!1&&(U=s.getProgramParameter(y,Bu)),U},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(y),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=zu++,this.cacheKey=t,this.usedTimes=1,this.program=y,this.vertexShader=R,this.fragmentShader=E,this}var h5=0,mo=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new go(t),e.set(t,n)),n}},go=class{constructor(t){this.id=h5++,this.code=t,this.usedTimes=0}};function u5(i){return i===j1||i===Di||i===Li}function d5(i,t,e,n,s,r){let a=new ai,o=new mo,l=new Set,c=[],u=new Map,f=n.logarithmicDepthBuffer,h=n.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function _(x){return l.add(x),x===0?"uv":`uv${x}`}function y(x,A,U,w,O,H){let X=w.fog,D=O.geometry,B=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?w.environment:null,V=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,K=t.get(x.envMap||B,V),Q=K&&K.mapping===Ai?K.image.height:null,it=m[x.type];x.precision!==null&&(h=n.getMaxPrecision(x.precision),h!==x.precision&&Tt("WebGLProgram.getParameters:",x.precision,"not supported, using",h,"instead."));let pt=D.morphAttributes.position||D.morphAttributes.normal||D.morphAttributes.color,vt=pt!==void 0?pt.length:0,Ht=0;D.morphAttributes.position!==void 0&&(Ht=1),D.morphAttributes.normal!==void 0&&(Ht=2),D.morphAttributes.color!==void 0&&(Ht=3);let Yt,Nt,J,dt;if(it){let Dt=_1[it];Yt=Dt.vertexShader,Nt=Dt.fragmentShader}else Yt=x.vertexShader,Nt=x.fragmentShader,o.update(x),J=o.getVertexShaderID(x),dt=o.getFragmentShaderID(x);let st=i.getRenderTarget(),Et=i.state.buffers.depth.getReversed(),Pt=O.isInstancedMesh===!0,wt=O.isBatchedMesh===!0,re=!!x.map,kt=!!x.matcap,Jt=!!K,ie=!!x.aoMap,zt=!!x.lightMap,ge=!!x.bumpMap,ae=!!x.normalMap,ze=!!x.displacementMap,P=!!x.emissiveMap,_e=!!x.metalnessMap,Vt=!!x.roughnessMap,ee=x.anisotropy>0,lt=x.clearcoat>0,le=x.dispersion>0,S=x.iridescence>0,g=x.sheen>0,F=x.transmission>0,Y=ee&&!!x.anisotropyMap,j=lt&&!!x.clearcoatMap,tt=lt&&!!x.clearcoatNormalMap,ot=lt&&!!x.clearcoatRoughnessMap,W=S&&!!x.iridescenceMap,Z=S&&!!x.iridescenceThicknessMap,ft=g&&!!x.sheenColorMap,_t=g&&!!x.sheenRoughnessMap,rt=!!x.specularMap,et=!!x.specularColorMap,Ct=!!x.specularIntensityMap,Ut=F&&!!x.transmissionMap,qt=F&&!!x.thicknessMap,C=!!x.gradientMap,nt=!!x.alphaMap,q=x.alphaTest>0,mt=!!x.alphaHash,at=!!x.extensions,$=r1;x.toneMapped&&(st===null||st.isXRRenderTarget===!0)&&($=i.toneMapping);let Mt={shaderID:it,shaderType:x.type,shaderName:x.name,vertexShader:Yt,fragmentShader:Nt,defines:x.defines,customVertexShaderID:J,customFragmentShaderID:dt,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:h,batching:wt,batchingColor:wt&&O._colorsTexture!==null,instancing:Pt,instancingColor:Pt&&O.instanceColor!==null,instancingMorph:Pt&&O.morphTexture!==null,outputColorSpace:st===null?i.outputColorSpace:st.isXRRenderTarget===!0?st.texture.colorSpace:Gt.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:re,matcap:kt,envMap:Jt,envMapMode:Jt&&K.mapping,envMapCubeUVHeight:Q,aoMap:ie,lightMap:zt,bumpMap:ge,normalMap:ae,displacementMap:ze,emissiveMap:P,normalMapObjectSpace:ae&&x.normalMapType===P0,normalMapTangentSpace:ae&&x.normalMapType===Za,packedNormalMap:ae&&x.normalMapType===Za&&u5(x.normalMap.format),metalnessMap:_e,roughnessMap:Vt,anisotropy:ee,anisotropyMap:Y,clearcoat:lt,clearcoatMap:j,clearcoatNormalMap:tt,clearcoatRoughnessMap:ot,dispersion:le,iridescence:S,iridescenceMap:W,iridescenceThicknessMap:Z,sheen:g,sheenColorMap:ft,sheenRoughnessMap:_t,specularMap:rt,specularColorMap:et,specularIntensityMap:Ct,transmission:F,transmissionMap:Ut,thicknessMap:qt,gradientMap:C,opaque:x.transparent===!1&&x.blending===on&&x.alphaToCoverage===!1,alphaMap:nt,alphaTest:q,alphaHash:mt,combine:x.combine,mapUv:re&&_(x.map.channel),aoMapUv:ie&&_(x.aoMap.channel),lightMapUv:zt&&_(x.lightMap.channel),bumpMapUv:ge&&_(x.bumpMap.channel),normalMapUv:ae&&_(x.normalMap.channel),displacementMapUv:ze&&_(x.displacementMap.channel),emissiveMapUv:P&&_(x.emissiveMap.channel),metalnessMapUv:_e&&_(x.metalnessMap.channel),roughnessMapUv:Vt&&_(x.roughnessMap.channel),anisotropyMapUv:Y&&_(x.anisotropyMap.channel),clearcoatMapUv:j&&_(x.clearcoatMap.channel),clearcoatNormalMapUv:tt&&_(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ot&&_(x.clearcoatRoughnessMap.channel),iridescenceMapUv:W&&_(x.iridescenceMap.channel),iridescenceThicknessMapUv:Z&&_(x.iridescenceThicknessMap.channel),sheenColorMapUv:ft&&_(x.sheenColorMap.channel),sheenRoughnessMapUv:_t&&_(x.sheenRoughnessMap.channel),specularMapUv:rt&&_(x.specularMap.channel),specularColorMapUv:et&&_(x.specularColorMap.channel),specularIntensityMapUv:Ct&&_(x.specularIntensityMap.channel),transmissionMapUv:Ut&&_(x.transmissionMap.channel),thicknessMapUv:qt&&_(x.thicknessMap.channel),alphaMapUv:nt&&_(x.alphaMap.channel),vertexTangents:!!D.attributes.tangent&&(ae||ee),vertexNormals:!!D.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!D.attributes.color&&D.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!D.attributes.uv&&(re||nt),fog:!!X,useFog:x.fog===!0,fogExp2:!!X&&X.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||D.attributes.normal===void 0&&ae===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:Et,skinning:O.isSkinnedMesh===!0,morphTargets:D.morphAttributes.position!==void 0,morphNormals:D.morphAttributes.normal!==void 0,morphColors:D.morphAttributes.color!==void 0,morphTargetsCount:vt,morphTextureStride:Ht,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbes:A.numLightProbes,numLightProbeGrids:H.length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:i.shadowMap.enabled&&U.length>0,shadowMapType:i.shadowMap.type,toneMapping:$,decodeVideoTexture:re&&x.map.isVideoTexture===!0&&Gt.getTransfer(x.map.colorSpace)===Zt,decodeVideoTextureEmissive:P&&x.emissiveMap.isVideoTexture===!0&&Gt.getTransfer(x.emissiveMap.colorSpace)===Zt,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===je,flipSided:x.side===Le,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:at&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(at&&x.extensions.multiDraw===!0||wt)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Mt.vertexUv1s=l.has(1),Mt.vertexUv2s=l.has(2),Mt.vertexUv3s=l.has(3),l.clear(),Mt}function p(x){let A=[];if(x.shaderID?A.push(x.shaderID):(A.push(x.customVertexShaderID),A.push(x.customFragmentShaderID)),x.defines!==void 0)for(let U in x.defines)A.push(U),A.push(x.defines[U]);return x.isRawShaderMaterial===!1&&(d(A,x),M(A,x),A.push(i.outputColorSpace)),A.push(x.customProgramCacheKey),A.join()}function d(x,A){x.push(A.precision),x.push(A.outputColorSpace),x.push(A.envMapMode),x.push(A.envMapCubeUVHeight),x.push(A.mapUv),x.push(A.alphaMapUv),x.push(A.lightMapUv),x.push(A.aoMapUv),x.push(A.bumpMapUv),x.push(A.normalMapUv),x.push(A.displacementMapUv),x.push(A.emissiveMapUv),x.push(A.metalnessMapUv),x.push(A.roughnessMapUv),x.push(A.anisotropyMapUv),x.push(A.clearcoatMapUv),x.push(A.clearcoatNormalMapUv),x.push(A.clearcoatRoughnessMapUv),x.push(A.iridescenceMapUv),x.push(A.iridescenceThicknessMapUv),x.push(A.sheenColorMapUv),x.push(A.sheenRoughnessMapUv),x.push(A.specularMapUv),x.push(A.specularColorMapUv),x.push(A.specularIntensityMapUv),x.push(A.transmissionMapUv),x.push(A.thicknessMapUv),x.push(A.combine),x.push(A.fogExp2),x.push(A.sizeAttenuation),x.push(A.morphTargetsCount),x.push(A.morphAttributeCount),x.push(A.numDirLights),x.push(A.numPointLights),x.push(A.numSpotLights),x.push(A.numSpotLightMaps),x.push(A.numHemiLights),x.push(A.numRectAreaLights),x.push(A.numDirLightShadows),x.push(A.numPointLightShadows),x.push(A.numSpotLightShadows),x.push(A.numSpotLightShadowsWithMaps),x.push(A.numLightProbes),x.push(A.shadowMapType),x.push(A.toneMapping),x.push(A.numClippingPlanes),x.push(A.numClipIntersection),x.push(A.depthPacking)}function M(x,A){a.disableAll(),A.instancing&&a.enable(0),A.instancingColor&&a.enable(1),A.instancingMorph&&a.enable(2),A.matcap&&a.enable(3),A.envMap&&a.enable(4),A.normalMapObjectSpace&&a.enable(5),A.normalMapTangentSpace&&a.enable(6),A.clearcoat&&a.enable(7),A.iridescence&&a.enable(8),A.alphaTest&&a.enable(9),A.vertexColors&&a.enable(10),A.vertexAlphas&&a.enable(11),A.vertexUv1s&&a.enable(12),A.vertexUv2s&&a.enable(13),A.vertexUv3s&&a.enable(14),A.vertexTangents&&a.enable(15),A.anisotropy&&a.enable(16),A.alphaHash&&a.enable(17),A.batching&&a.enable(18),A.dispersion&&a.enable(19),A.batchingColor&&a.enable(20),A.gradientMap&&a.enable(21),A.packedNormalMap&&a.enable(22),A.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),A.fog&&a.enable(0),A.useFog&&a.enable(1),A.flatShading&&a.enable(2),A.logarithmicDepthBuffer&&a.enable(3),A.reversedDepthBuffer&&a.enable(4),A.skinning&&a.enable(5),A.morphTargets&&a.enable(6),A.morphNormals&&a.enable(7),A.morphColors&&a.enable(8),A.premultipliedAlpha&&a.enable(9),A.shadowMapEnabled&&a.enable(10),A.doubleSided&&a.enable(11),A.flipSided&&a.enable(12),A.useDepthPacking&&a.enable(13),A.dithering&&a.enable(14),A.transmission&&a.enable(15),A.sheen&&a.enable(16),A.opaque&&a.enable(17),A.pointsUvs&&a.enable(18),A.decodeVideoTexture&&a.enable(19),A.decodeVideoTextureEmissive&&a.enable(20),A.alphaToCoverage&&a.enable(21),A.numLightProbeGrids>0&&a.enable(22),x.push(a.mask)}function b(x){let A=m[x.type],U;if(A){let w=_1[A];U=q0.clone(w.uniforms)}else U=x.uniforms;return U}function T(x,A){let U=u.get(A);return U!==void 0?++U.usedTimes:(U=new c5(i,A,x,s),c.push(U),u.set(A,U)),U}function R(x){if(--x.usedTimes===0){let A=c.indexOf(x);c[A]=c[c.length-1],c.pop(),u.delete(x.cacheKey),x.destroy()}}function E(x){o.remove(x)}function I(){o.dispose()}return{getParameters:y,getProgramCacheKey:p,getUniforms:b,acquireProgram:T,releaseProgram:R,releaseShaderCache:E,programs:c,dispose:I}}function f5(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function p5(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function d2(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function f2(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(h){let m=0;return h.isInstancedMesh&&(m+=2),h.isSkinnedMesh&&(m+=1),m}function o(h,m,_,y,p,d){let M=i[t];return M===void 0?(M={id:h.id,object:h,geometry:m,material:_,materialVariant:a(h),groupOrder:y,renderOrder:h.renderOrder,z:p,group:d},i[t]=M):(M.id=h.id,M.object=h,M.geometry=m,M.material=_,M.materialVariant=a(h),M.groupOrder=y,M.renderOrder=h.renderOrder,M.z=p,M.group=d),t++,M}function l(h,m,_,y,p,d){let M=o(h,m,_,y,p,d);_.transmission>0?n.push(M):_.transparent===!0?s.push(M):e.push(M)}function c(h,m,_,y,p,d){let M=o(h,m,_,y,p,d);_.transmission>0?n.unshift(M):_.transparent===!0?s.unshift(M):e.unshift(M)}function u(h,m){e.length>1&&e.sort(h||p5),n.length>1&&n.sort(m||d2),s.length>1&&s.sort(m||d2)}function f(){for(let h=t,m=i.length;h<m;h++){let _=i[h];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:f,sort:u}}function m5(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new f2,i.set(n,[a])):s>=r.length?(a=new f2,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function g5(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new N,color:new Xt};break;case"SpotLight":e={position:new N,direction:new N,color:new Xt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new N,color:new Xt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new N,skyColor:new Xt,groundColor:new Xt};break;case"RectAreaLight":e={color:new Xt,position:new N,halfWidth:new N,halfHeight:new N};break}return i[t.id]=e,e}}}function _5(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new It};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new It};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new It,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var x5=0;function v5(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function y5(i){let t=new g5,e=_5(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new N);let s=new N,r=new he,a=new he;function o(c){let u=0,f=0,h=0;for(let A=0;A<9;A++)n.probe[A].set(0,0,0);let m=0,_=0,y=0,p=0,d=0,M=0,b=0,T=0,R=0,E=0,I=0;c.sort(v5);for(let A=0,U=c.length;A<U;A++){let w=c[A],O=w.color,H=w.intensity,X=w.distance,D=null;if(w.shadow&&w.shadow.map&&(w.shadow.map.texture.format===j1?D=w.shadow.map.texture:D=w.shadow.map.depthTexture||w.shadow.map.texture),w.isAmbientLight)u+=O.r*H,f+=O.g*H,h+=O.b*H;else if(w.isLightProbe){for(let B=0;B<9;B++)n.probe[B].addScaledVector(w.sh.coefficients[B],H);I++}else if(w.isDirectionalLight){let B=t.get(w);if(B.color.copy(w.color).multiplyScalar(w.intensity),w.castShadow){let V=w.shadow,K=e.get(w);K.shadowIntensity=V.intensity,K.shadowBias=V.bias,K.shadowNormalBias=V.normalBias,K.shadowRadius=V.radius,K.shadowMapSize=V.mapSize,n.directionalShadow[m]=K,n.directionalShadowMap[m]=D,n.directionalShadowMatrix[m]=w.shadow.matrix,M++}n.directional[m]=B,m++}else if(w.isSpotLight){let B=t.get(w);B.position.setFromMatrixPosition(w.matrixWorld),B.color.copy(O).multiplyScalar(H),B.distance=X,B.coneCos=Math.cos(w.angle),B.penumbraCos=Math.cos(w.angle*(1-w.penumbra)),B.decay=w.decay,n.spot[y]=B;let V=w.shadow;if(w.map&&(n.spotLightMap[R]=w.map,R++,V.updateMatrices(w),w.castShadow&&E++),n.spotLightMatrix[y]=V.matrix,w.castShadow){let K=e.get(w);K.shadowIntensity=V.intensity,K.shadowBias=V.bias,K.shadowNormalBias=V.normalBias,K.shadowRadius=V.radius,K.shadowMapSize=V.mapSize,n.spotShadow[y]=K,n.spotShadowMap[y]=D,T++}y++}else if(w.isRectAreaLight){let B=t.get(w);B.color.copy(O).multiplyScalar(H),B.halfWidth.set(w.width*.5,0,0),B.halfHeight.set(0,w.height*.5,0),n.rectArea[p]=B,p++}else if(w.isPointLight){let B=t.get(w);if(B.color.copy(w.color).multiplyScalar(w.intensity),B.distance=w.distance,B.decay=w.decay,w.castShadow){let V=w.shadow,K=e.get(w);K.shadowIntensity=V.intensity,K.shadowBias=V.bias,K.shadowNormalBias=V.normalBias,K.shadowRadius=V.radius,K.shadowMapSize=V.mapSize,K.shadowCameraNear=V.camera.near,K.shadowCameraFar=V.camera.far,n.pointShadow[_]=K,n.pointShadowMap[_]=D,n.pointShadowMatrix[_]=w.shadow.matrix,b++}n.point[_]=B,_++}else if(w.isHemisphereLight){let B=t.get(w);B.skyColor.copy(w.color).multiplyScalar(H),B.groundColor.copy(w.groundColor).multiplyScalar(H),n.hemi[d]=B,d++}}p>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ct.LTC_FLOAT_1,n.rectAreaLTC2=ct.LTC_FLOAT_2):(n.rectAreaLTC1=ct.LTC_HALF_1,n.rectAreaLTC2=ct.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=f,n.ambient[2]=h;let x=n.hash;(x.directionalLength!==m||x.pointLength!==_||x.spotLength!==y||x.rectAreaLength!==p||x.hemiLength!==d||x.numDirectionalShadows!==M||x.numPointShadows!==b||x.numSpotShadows!==T||x.numSpotMaps!==R||x.numLightProbes!==I)&&(n.directional.length=m,n.spot.length=y,n.rectArea.length=p,n.point.length=_,n.hemi.length=d,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=b,n.pointShadowMap.length=b,n.spotShadow.length=T,n.spotShadowMap.length=T,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=b,n.spotLightMatrix.length=T+R-E,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=I,x.directionalLength=m,x.pointLength=_,x.spotLength=y,x.rectAreaLength=p,x.hemiLength=d,x.numDirectionalShadows=M,x.numPointShadows=b,x.numSpotShadows=T,x.numSpotMaps=R,x.numLightProbes=I,n.version=x5++)}function l(c,u){let f=0,h=0,m=0,_=0,y=0,p=u.matrixWorldInverse;for(let d=0,M=c.length;d<M;d++){let b=c[d];if(b.isDirectionalLight){let T=n.directional[f];T.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(p),f++}else if(b.isSpotLight){let T=n.spot[m];T.position.setFromMatrixPosition(b.matrixWorld),T.position.applyMatrix4(p),T.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(p),m++}else if(b.isRectAreaLight){let T=n.rectArea[_];T.position.setFromMatrixPosition(b.matrixWorld),T.position.applyMatrix4(p),a.identity(),r.copy(b.matrixWorld),r.premultiply(p),a.extractRotation(r),T.halfWidth.set(b.width*.5,0,0),T.halfHeight.set(0,b.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),_++}else if(b.isPointLight){let T=n.point[h];T.position.setFromMatrixPosition(b.matrixWorld),T.position.applyMatrix4(p),h++}else if(b.isHemisphereLight){let T=n.hemi[y];T.direction.setFromMatrixPosition(b.matrixWorld),T.direction.transformDirection(p),y++}}}return{setup:o,setupView:l,state:n}}function p2(i){let t=new y5(i),e=[],n=[],s=[];function r(h){f.camera=h,e.length=0,n.length=0,s.length=0}function a(h){e.push(h)}function o(h){n.push(h)}function l(h){s.push(h)}function c(){t.setup(e)}function u(h){t.setupView(e,h)}let f={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:f,setupLights:c,setupLightsView:u,pushLight:a,pushShadow:o,pushLightProbeGrid:l}}function M5(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new p2(i),t.set(s,[o])):r>=a.length?(o=new p2(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var S5=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,b5=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,T5=[new N(1,0,0),new N(-1,0,0),new N(0,1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1)],E5=[new N(0,-1,0),new N(0,-1,0),new N(0,0,1),new N(0,0,-1),new N(0,-1,0),new N(0,-1,0)],m2=new he,Ui=new N,lo=new N;function A5(i,t,e){let n=new hi,s=new It,r=new It,a=new ue,o=new Fs,l=new Os,c={},u=e.maxTextureSize,f={[E1]:Le,[Le]:E1,[je]:je},h=new De({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new It},radius:{value:4}},vertexShader:S5,fragmentShader:b5}),m=h.clone();m.defines.HORIZONTAL_PASS=1;let _=new Fe;_.setAttribute("position",new We(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Oe(_,h),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ti;let d=this.type;this.render=function(E,I,x){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||E.length===0)return;this.type===o0&&(Tt("WebGLShadowMap: PCFSoftShadowMap has been deprecated. Using PCFShadowMap instead."),this.type=Ti);let A=i.getRenderTarget(),U=i.getActiveCubeFace(),w=i.getActiveMipmapLevel(),O=i.state;O.setBlending(p1),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);let H=d!==this.type;H&&I.traverse(function(X){X.material&&(Array.isArray(X.material)?X.material.forEach(D=>D.needsUpdate=!0):X.material.needsUpdate=!0)});for(let X=0,D=E.length;X<D;X++){let B=E[X],V=B.shadow;if(V===void 0){Tt("WebGLShadowMap:",B,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let K=V.getFrameExtents();s.multiply(K),r.copy(V.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/K.x),s.x=r.x*K.x,V.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/K.y),s.y=r.y*K.y,V.mapSize.y=r.y));let Q=i.state.buffers.depth.getReversed();if(V.camera._reversedDepth=Q,V.map===null||H===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Bn){if(B.isPointLight){Tt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new qe(s.x,s.y,{format:j1,type:m1,minFilter:Te,magFilter:Te,generateMipmaps:!1}),V.map.texture.name=B.name+".shadowMap",V.map.depthTexture=new w1(s.x,s.y,o1),V.map.depthTexture.name=B.name+".shadowMapDepth",V.map.depthTexture.format=f1,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Se,V.map.depthTexture.magFilter=Se}else B.isPointLight?(V.map=new kr(s.x),V.map.depthTexture=new Ns(s.x,a1)):(V.map=new qe(s.x,s.y),V.map.depthTexture=new w1(s.x,s.y,a1)),V.map.depthTexture.name=B.name+".shadowMap",V.map.depthTexture.format=f1,this.type===Ti?(V.map.depthTexture.compareFunction=Q?Fr:Ur,V.map.depthTexture.minFilter=Te,V.map.depthTexture.magFilter=Te):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=Se,V.map.depthTexture.magFilter=Se);V.camera.updateProjectionMatrix()}let it=V.map.isWebGLCubeRenderTarget?6:1;for(let pt=0;pt<it;pt++){if(V.map.isWebGLCubeRenderTarget)i.setRenderTarget(V.map,pt),i.clear();else{pt===0&&(i.setRenderTarget(V.map),i.clear());let vt=V.getViewport(pt);a.set(r.x*vt.x,r.y*vt.y,r.x*vt.z,r.y*vt.w),O.viewport(a)}if(B.isPointLight){let vt=V.camera,Ht=V.matrix,Yt=B.distance||vt.far;Yt!==vt.far&&(vt.far=Yt,vt.updateProjectionMatrix()),Ui.setFromMatrixPosition(B.matrixWorld),vt.position.copy(Ui),lo.copy(vt.position),lo.add(T5[pt]),vt.up.copy(E5[pt]),vt.lookAt(lo),vt.updateMatrixWorld(),Ht.makeTranslation(-Ui.x,-Ui.y,-Ui.z),m2.multiplyMatrices(vt.projectionMatrix,vt.matrixWorldInverse),V._frustum.setFromProjectionMatrix(m2,vt.coordinateSystem,vt.reversedDepth)}else V.updateMatrices(B);n=V.getFrustum(),T(I,x,V.camera,B,this.type)}V.isPointLightShadow!==!0&&this.type===Bn&&M(V,x),V.needsUpdate=!1}d=this.type,p.needsUpdate=!1,i.setRenderTarget(A,U,w)};function M(E,I){let x=t.update(y);h.defines.VSM_SAMPLES!==E.blurSamples&&(h.defines.VSM_SAMPLES=E.blurSamples,m.defines.VSM_SAMPLES=E.blurSamples,h.needsUpdate=!0,m.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new qe(s.x,s.y,{format:j1,type:m1})),h.uniforms.shadow_pass.value=E.map.depthTexture,h.uniforms.resolution.value=E.mapSize,h.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(I,null,x,h,y,null),m.uniforms.shadow_pass.value=E.mapPass.texture,m.uniforms.resolution.value=E.mapSize,m.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(I,null,x,m,y,null)}function b(E,I,x,A){let U=null,w=x.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(w!==void 0)U=w;else if(U=x.isPointLight===!0?l:o,i.localClippingEnabled&&I.clipShadows===!0&&Array.isArray(I.clippingPlanes)&&I.clippingPlanes.length!==0||I.displacementMap&&I.displacementScale!==0||I.alphaMap&&I.alphaTest>0||I.map&&I.alphaTest>0||I.alphaToCoverage===!0){let O=U.uuid,H=I.uuid,X=c[O];X===void 0&&(X={},c[O]=X);let D=X[H];D===void 0&&(D=U.clone(),X[H]=D,I.addEventListener("dispose",R)),U=D}if(U.visible=I.visible,U.wireframe=I.wireframe,A===Bn?U.side=I.shadowSide!==null?I.shadowSide:I.side:U.side=I.shadowSide!==null?I.shadowSide:f[I.side],U.alphaMap=I.alphaMap,U.alphaTest=I.alphaToCoverage===!0?.5:I.alphaTest,U.map=I.map,U.clipShadows=I.clipShadows,U.clippingPlanes=I.clippingPlanes,U.clipIntersection=I.clipIntersection,U.displacementMap=I.displacementMap,U.displacementScale=I.displacementScale,U.displacementBias=I.displacementBias,U.wireframeLinewidth=I.wireframeLinewidth,U.linewidth=I.linewidth,x.isPointLight===!0&&U.isMeshDistanceMaterial===!0){let O=i.properties.get(U);O.light=x}return U}function T(E,I,x,A,U){if(E.visible===!1)return;if(E.layers.test(I.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&U===Bn)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(x.matrixWorldInverse,E.matrixWorld);let H=t.update(E),X=E.material;if(Array.isArray(X)){let D=H.groups;for(let B=0,V=D.length;B<V;B++){let K=D[B],Q=X[K.materialIndex];if(Q&&Q.visible){let it=b(E,Q,A,U);E.onBeforeShadow(i,E,I,x,H,it,K),i.renderBufferDirect(x,null,H,it,E,K),E.onAfterShadow(i,E,I,x,H,it,K)}}}else if(X.visible){let D=b(E,X,A,U);E.onBeforeShadow(i,E,I,x,H,D,null),i.renderBufferDirect(x,null,H,D,E,null),E.onAfterShadow(i,E,I,x,H,D,null)}}let O=E.children;for(let H=0,X=O.length;H<X;H++)T(O[H],I,x,A,U)}function R(E){E.target.removeEventListener("dispose",R);for(let x in c){let A=c[x],U=E.target.uuid;U in A&&(A[U].dispose(),delete A[U])}}}function w5(i,t){function e(){let C=!1,nt=new ue,q=null,mt=new ue(0,0,0,0);return{setMask:function(at){q!==at&&!C&&(i.colorMask(at,at,at,at),q=at)},setLocked:function(at){C=at},setClear:function(at,$,Mt,Dt,de){de===!0&&(at*=Dt,$*=Dt,Mt*=Dt),nt.set(at,$,Mt,Dt),mt.equals(nt)===!1&&(i.clearColor(at,$,Mt,Dt),mt.copy(nt))},reset:function(){C=!1,q=null,mt.set(-1,0,0,0)}}}function n(){let C=!1,nt=!1,q=null,mt=null,at=null;return{setReversed:function($){if(nt!==$){let Mt=t.get("EXT_clip_control");$?Mt.clipControlEXT(Mt.LOWER_LEFT_EXT,Mt.ZERO_TO_ONE_EXT):Mt.clipControlEXT(Mt.LOWER_LEFT_EXT,Mt.NEGATIVE_ONE_TO_ONE_EXT),nt=$;let Dt=at;at=null,this.setClear(Dt)}},getReversed:function(){return nt},setTest:function($){$?st(i.DEPTH_TEST):Et(i.DEPTH_TEST)},setMask:function($){q!==$&&!C&&(i.depthMask($),q=$)},setFunc:function($){if(nt&&($=k0[$]),mt!==$){switch($){case ms:i.depthFunc(i.NEVER);break;case gs:i.depthFunc(i.ALWAYS);break;case _s:i.depthFunc(i.LESS);break;case ln:i.depthFunc(i.LEQUAL);break;case xs:i.depthFunc(i.EQUAL);break;case vs:i.depthFunc(i.GEQUAL);break;case ys:i.depthFunc(i.GREATER);break;case Ms:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}mt=$}},setLocked:function($){C=$},setClear:function($){at!==$&&(at=$,nt&&($=1-$),i.clearDepth($))},reset:function(){C=!1,q=null,mt=null,at=null,nt=!1}}}function s(){let C=!1,nt=null,q=null,mt=null,at=null,$=null,Mt=null,Dt=null,de=null;return{setTest:function(Kt){C||(Kt?st(i.STENCIL_TEST):Et(i.STENCIL_TEST))},setMask:function(Kt){nt!==Kt&&!C&&(i.stencilMask(Kt),nt=Kt)},setFunc:function(Kt,x1,l1){(q!==Kt||mt!==x1||at!==l1)&&(i.stencilFunc(Kt,x1,l1),q=Kt,mt=x1,at=l1)},setOp:function(Kt,x1,l1){($!==Kt||Mt!==x1||Dt!==l1)&&(i.stencilOp(Kt,x1,l1),$=Kt,Mt=x1,Dt=l1)},setLocked:function(Kt){C=Kt},setClear:function(Kt){de!==Kt&&(i.clearStencil(Kt),de=Kt)},reset:function(){C=!1,nt=null,q=null,mt=null,at=null,$=null,Mt=null,Dt=null,de=null}}}let r=new e,a=new n,o=new s,l=new WeakMap,c=new WeakMap,u={},f={},h={},m=new WeakMap,_=[],y=null,p=!1,d=null,M=null,b=null,T=null,R=null,E=null,I=null,x=new Xt(0,0,0),A=0,U=!1,w=null,O=null,H=null,X=null,D=null,B=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,K=0,Q=i.getParameter(i.VERSION);Q.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(Q)[1]),V=K>=1):Q.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(Q)[1]),V=K>=2);let it=null,pt={},vt=i.getParameter(i.SCISSOR_BOX),Ht=i.getParameter(i.VIEWPORT),Yt=new ue().fromArray(vt),Nt=new ue().fromArray(Ht);function J(C,nt,q,mt){let at=new Uint8Array(4),$=i.createTexture();i.bindTexture(C,$),i.texParameteri(C,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(C,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Mt=0;Mt<q;Mt++)C===i.TEXTURE_3D||C===i.TEXTURE_2D_ARRAY?i.texImage3D(nt,0,i.RGBA,1,1,mt,0,i.RGBA,i.UNSIGNED_BYTE,at):i.texImage2D(nt+Mt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,at);return $}let dt={};dt[i.TEXTURE_2D]=J(i.TEXTURE_2D,i.TEXTURE_2D,1),dt[i.TEXTURE_CUBE_MAP]=J(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),dt[i.TEXTURE_2D_ARRAY]=J(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),dt[i.TEXTURE_3D]=J(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),st(i.DEPTH_TEST),a.setFunc(ln),ge(!1),ae(Ra),st(i.CULL_FACE),ie(p1);function st(C){u[C]!==!0&&(i.enable(C),u[C]=!0)}function Et(C){u[C]!==!1&&(i.disable(C),u[C]=!1)}function Pt(C,nt){return h[C]!==nt?(i.bindFramebuffer(C,nt),h[C]=nt,C===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=nt),C===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=nt),!0):!1}function wt(C,nt){let q=_,mt=!1;if(C){q=m.get(nt),q===void 0&&(q=[],m.set(nt,q));let at=C.textures;if(q.length!==at.length||q[0]!==i.COLOR_ATTACHMENT0){for(let $=0,Mt=at.length;$<Mt;$++)q[$]=i.COLOR_ATTACHMENT0+$;q.length=at.length,mt=!0}}else q[0]!==i.BACK&&(q[0]=i.BACK,mt=!0);mt&&i.drawBuffers(q)}function re(C){return y!==C?(i.useProgram(C),y=C,!0):!1}let kt={[z1]:i.FUNC_ADD,[c0]:i.FUNC_SUBTRACT,[h0]:i.FUNC_REVERSE_SUBTRACT};kt[u0]=i.MIN,kt[d0]=i.MAX;let Jt={[f0]:i.ZERO,[p0]:i.ONE,[m0]:i.SRC_COLOR,[fs]:i.SRC_ALPHA,[M0]:i.SRC_ALPHA_SATURATE,[v0]:i.DST_COLOR,[_0]:i.DST_ALPHA,[g0]:i.ONE_MINUS_SRC_COLOR,[ps]:i.ONE_MINUS_SRC_ALPHA,[y0]:i.ONE_MINUS_DST_COLOR,[x0]:i.ONE_MINUS_DST_ALPHA,[S0]:i.CONSTANT_COLOR,[b0]:i.ONE_MINUS_CONSTANT_COLOR,[T0]:i.CONSTANT_ALPHA,[E0]:i.ONE_MINUS_CONSTANT_ALPHA};function ie(C,nt,q,mt,at,$,Mt,Dt,de,Kt){if(C===p1){p===!0&&(Et(i.BLEND),p=!1);return}if(p===!1&&(st(i.BLEND),p=!0),C!==l0){if(C!==d||Kt!==U){if((M!==z1||R!==z1)&&(i.blendEquation(i.FUNC_ADD),M=z1,R=z1),Kt)switch(C){case on:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ei:i.blendFunc(i.ONE,i.ONE);break;case Pa:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Ia:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:At("WebGLState: Invalid blending: ",C);break}else switch(C){case on:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ei:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Pa:At("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Ia:At("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:At("WebGLState: Invalid blending: ",C);break}b=null,T=null,E=null,I=null,x.set(0,0,0),A=0,d=C,U=Kt}return}at=at||nt,$=$||q,Mt=Mt||mt,(nt!==M||at!==R)&&(i.blendEquationSeparate(kt[nt],kt[at]),M=nt,R=at),(q!==b||mt!==T||$!==E||Mt!==I)&&(i.blendFuncSeparate(Jt[q],Jt[mt],Jt[$],Jt[Mt]),b=q,T=mt,E=$,I=Mt),(Dt.equals(x)===!1||de!==A)&&(i.blendColor(Dt.r,Dt.g,Dt.b,de),x.copy(Dt),A=de),d=C,U=!1}function zt(C,nt){C.side===je?Et(i.CULL_FACE):st(i.CULL_FACE);let q=C.side===Le;nt&&(q=!q),ge(q),C.blending===on&&C.transparent===!1?ie(p1):ie(C.blending,C.blendEquation,C.blendSrc,C.blendDst,C.blendEquationAlpha,C.blendSrcAlpha,C.blendDstAlpha,C.blendColor,C.blendAlpha,C.premultipliedAlpha),a.setFunc(C.depthFunc),a.setTest(C.depthTest),a.setMask(C.depthWrite),r.setMask(C.colorWrite);let mt=C.stencilWrite;o.setTest(mt),mt&&(o.setMask(C.stencilWriteMask),o.setFunc(C.stencilFunc,C.stencilRef,C.stencilFuncMask),o.setOp(C.stencilFail,C.stencilZFail,C.stencilZPass)),P(C.polygonOffset,C.polygonOffsetFactor,C.polygonOffsetUnits),C.alphaToCoverage===!0?st(i.SAMPLE_ALPHA_TO_COVERAGE):Et(i.SAMPLE_ALPHA_TO_COVERAGE)}function ge(C){w!==C&&(C?i.frontFace(i.CW):i.frontFace(i.CCW),w=C)}function ae(C){C!==r0?(st(i.CULL_FACE),C!==O&&(C===Ra?i.cullFace(i.BACK):C===a0?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Et(i.CULL_FACE),O=C}function ze(C){C!==H&&(V&&i.lineWidth(C),H=C)}function P(C,nt,q){C?(st(i.POLYGON_OFFSET_FILL),(X!==nt||D!==q)&&(X=nt,D=q,a.getReversed()&&(nt=-nt),i.polygonOffset(nt,q))):Et(i.POLYGON_OFFSET_FILL)}function _e(C){C?st(i.SCISSOR_TEST):Et(i.SCISSOR_TEST)}function Vt(C){C===void 0&&(C=i.TEXTURE0+B-1),it!==C&&(i.activeTexture(C),it=C)}function ee(C,nt,q){q===void 0&&(it===null?q=i.TEXTURE0+B-1:q=it);let mt=pt[q];mt===void 0&&(mt={type:void 0,texture:void 0},pt[q]=mt),(mt.type!==C||mt.texture!==nt)&&(it!==q&&(i.activeTexture(q),it=q),i.bindTexture(C,nt||dt[C]),mt.type=C,mt.texture=nt)}function lt(){let C=pt[it];C!==void 0&&C.type!==void 0&&(i.bindTexture(C.type,null),C.type=void 0,C.texture=void 0)}function le(){try{i.compressedTexImage2D(...arguments)}catch(C){At("WebGLState:",C)}}function S(){try{i.compressedTexImage3D(...arguments)}catch(C){At("WebGLState:",C)}}function g(){try{i.texSubImage2D(...arguments)}catch(C){At("WebGLState:",C)}}function F(){try{i.texSubImage3D(...arguments)}catch(C){At("WebGLState:",C)}}function Y(){try{i.compressedTexSubImage2D(...arguments)}catch(C){At("WebGLState:",C)}}function j(){try{i.compressedTexSubImage3D(...arguments)}catch(C){At("WebGLState:",C)}}function tt(){try{i.texStorage2D(...arguments)}catch(C){At("WebGLState:",C)}}function ot(){try{i.texStorage3D(...arguments)}catch(C){At("WebGLState:",C)}}function W(){try{i.texImage2D(...arguments)}catch(C){At("WebGLState:",C)}}function Z(){try{i.texImage3D(...arguments)}catch(C){At("WebGLState:",C)}}function ft(C){return f[C]!==void 0?f[C]:i.getParameter(C)}function _t(C,nt){f[C]!==nt&&(i.pixelStorei(C,nt),f[C]=nt)}function rt(C){Yt.equals(C)===!1&&(i.scissor(C.x,C.y,C.z,C.w),Yt.copy(C))}function et(C){Nt.equals(C)===!1&&(i.viewport(C.x,C.y,C.z,C.w),Nt.copy(C))}function Ct(C,nt){let q=c.get(nt);q===void 0&&(q=new WeakMap,c.set(nt,q));let mt=q.get(C);mt===void 0&&(mt=i.getUniformBlockIndex(nt,C.name),q.set(C,mt))}function Ut(C,nt){let mt=c.get(nt).get(C);l.get(nt)!==mt&&(i.uniformBlockBinding(nt,mt,C.__bindingPointIndex),l.set(nt,mt))}function qt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},f={},it=null,pt={},h={},m=new WeakMap,_=[],y=null,p=!1,d=null,M=null,b=null,T=null,R=null,E=null,I=null,x=new Xt(0,0,0),A=0,U=!1,w=null,O=null,H=null,X=null,D=null,Yt.set(0,0,i.canvas.width,i.canvas.height),Nt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:st,disable:Et,bindFramebuffer:Pt,drawBuffers:wt,useProgram:re,setBlending:ie,setMaterial:zt,setFlipSided:ge,setCullFace:ae,setLineWidth:ze,setPolygonOffset:P,setScissorTest:_e,activeTexture:Vt,bindTexture:ee,unbindTexture:lt,compressedTexImage2D:le,compressedTexImage3D:S,texImage2D:W,texImage3D:Z,pixelStorei:_t,getParameter:ft,updateUBOMapping:Ct,uniformBlockBinding:Ut,texStorage2D:tt,texStorage3D:ot,texSubImage2D:g,texSubImage3D:F,compressedTexSubImage2D:Y,compressedTexSubImage3D:j,scissor:rt,viewport:et,reset:qt}}function C5(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new It,u=new WeakMap,f=new Set,h,m=new WeakMap,_=!1;try{_=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function y(S,g){return _?new OffscreenCanvas(S,g):si("canvas")}function p(S,g,F){let Y=1,j=le(S);if((j.width>F||j.height>F)&&(Y=F/Math.max(j.width,j.height)),Y<1)if(typeof HTMLImageElement<"u"&&S instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&S instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&S instanceof ImageBitmap||typeof VideoFrame<"u"&&S instanceof VideoFrame){let tt=Math.floor(Y*j.width),ot=Math.floor(Y*j.height);h===void 0&&(h=y(tt,ot));let W=g?y(tt,ot):h;return W.width=tt,W.height=ot,W.getContext("2d").drawImage(S,0,0,tt,ot),Tt("WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+tt+"x"+ot+")."),W}else return"data"in S&&Tt("WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),S;return S}function d(S){return S.generateMipmaps}function M(S){i.generateMipmap(S)}function b(S){return S.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:S.isWebGL3DRenderTarget?i.TEXTURE_3D:S.isWebGLArrayRenderTarget||S.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function T(S,g,F,Y,j,tt=!1){if(S!==null){if(i[S]!==void 0)return i[S];Tt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+S+"'")}let ot;Y&&(ot=t.get("EXT_texture_norm16"),ot||Tt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let W=g;if(g===i.RED&&(F===i.FLOAT&&(W=i.R32F),F===i.HALF_FLOAT&&(W=i.R16F),F===i.UNSIGNED_BYTE&&(W=i.R8),F===i.UNSIGNED_SHORT&&ot&&(W=ot.R16_EXT),F===i.SHORT&&ot&&(W=ot.R16_SNORM_EXT)),g===i.RED_INTEGER&&(F===i.UNSIGNED_BYTE&&(W=i.R8UI),F===i.UNSIGNED_SHORT&&(W=i.R16UI),F===i.UNSIGNED_INT&&(W=i.R32UI),F===i.BYTE&&(W=i.R8I),F===i.SHORT&&(W=i.R16I),F===i.INT&&(W=i.R32I)),g===i.RG&&(F===i.FLOAT&&(W=i.RG32F),F===i.HALF_FLOAT&&(W=i.RG16F),F===i.UNSIGNED_BYTE&&(W=i.RG8),F===i.UNSIGNED_SHORT&&ot&&(W=ot.RG16_EXT),F===i.SHORT&&ot&&(W=ot.RG16_SNORM_EXT)),g===i.RG_INTEGER&&(F===i.UNSIGNED_BYTE&&(W=i.RG8UI),F===i.UNSIGNED_SHORT&&(W=i.RG16UI),F===i.UNSIGNED_INT&&(W=i.RG32UI),F===i.BYTE&&(W=i.RG8I),F===i.SHORT&&(W=i.RG16I),F===i.INT&&(W=i.RG32I)),g===i.RGB_INTEGER&&(F===i.UNSIGNED_BYTE&&(W=i.RGB8UI),F===i.UNSIGNED_SHORT&&(W=i.RGB16UI),F===i.UNSIGNED_INT&&(W=i.RGB32UI),F===i.BYTE&&(W=i.RGB8I),F===i.SHORT&&(W=i.RGB16I),F===i.INT&&(W=i.RGB32I)),g===i.RGBA_INTEGER&&(F===i.UNSIGNED_BYTE&&(W=i.RGBA8UI),F===i.UNSIGNED_SHORT&&(W=i.RGBA16UI),F===i.UNSIGNED_INT&&(W=i.RGBA32UI),F===i.BYTE&&(W=i.RGBA8I),F===i.SHORT&&(W=i.RGBA16I),F===i.INT&&(W=i.RGBA32I)),g===i.RGB&&(F===i.UNSIGNED_SHORT&&ot&&(W=ot.RGB16_EXT),F===i.SHORT&&ot&&(W=ot.RGB16_SNORM_EXT),F===i.UNSIGNED_INT_5_9_9_9_REV&&(W=i.RGB9_E5),F===i.UNSIGNED_INT_10F_11F_11F_REV&&(W=i.R11F_G11F_B10F)),g===i.RGBA){let Z=tt?ni:Gt.getTransfer(j);F===i.FLOAT&&(W=i.RGBA32F),F===i.HALF_FLOAT&&(W=i.RGBA16F),F===i.UNSIGNED_BYTE&&(W=Z===Zt?i.SRGB8_ALPHA8:i.RGBA8),F===i.UNSIGNED_SHORT&&ot&&(W=ot.RGBA16_EXT),F===i.SHORT&&ot&&(W=ot.RGBA16_SNORM_EXT),F===i.UNSIGNED_SHORT_4_4_4_4&&(W=i.RGBA4),F===i.UNSIGNED_SHORT_5_5_5_1&&(W=i.RGB5_A1)}return(W===i.R16F||W===i.R32F||W===i.RG16F||W===i.RG32F||W===i.RGBA16F||W===i.RGBA32F)&&t.get("EXT_color_buffer_float"),W}function R(S,g){let F;return S?g===null||g===a1||g===kn?F=i.DEPTH24_STENCIL8:g===o1?F=i.DEPTH32F_STENCIL8:g===zn&&(F=i.DEPTH24_STENCIL8,Tt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):g===null||g===a1||g===kn?F=i.DEPTH_COMPONENT24:g===o1?F=i.DEPTH_COMPONENT32F:g===zn&&(F=i.DEPTH_COMPONENT16),F}function E(S,g){return d(S)===!0||S.isFramebufferTexture&&S.minFilter!==Se&&S.minFilter!==Te?Math.log2(Math.max(g.width,g.height))+1:S.mipmaps!==void 0&&S.mipmaps.length>0?S.mipmaps.length:S.isCompressedTexture&&Array.isArray(S.image)?g.mipmaps.length:1}function I(S){let g=S.target;g.removeEventListener("dispose",I),A(g),g.isVideoTexture&&u.delete(g),g.isHTMLTexture&&f.delete(g)}function x(S){let g=S.target;g.removeEventListener("dispose",x),w(g)}function A(S){let g=n.get(S);if(g.__webglInit===void 0)return;let F=S.source,Y=m.get(F);if(Y){let j=Y[g.__cacheKey];j.usedTimes--,j.usedTimes===0&&U(S),Object.keys(Y).length===0&&m.delete(F)}n.remove(S)}function U(S){let g=n.get(S);i.deleteTexture(g.__webglTexture);let F=S.source,Y=m.get(F);delete Y[g.__cacheKey],a.memory.textures--}function w(S){let g=n.get(S);if(S.depthTexture&&(S.depthTexture.dispose(),n.remove(S.depthTexture)),S.isWebGLCubeRenderTarget)for(let Y=0;Y<6;Y++){if(Array.isArray(g.__webglFramebuffer[Y]))for(let j=0;j<g.__webglFramebuffer[Y].length;j++)i.deleteFramebuffer(g.__webglFramebuffer[Y][j]);else i.deleteFramebuffer(g.__webglFramebuffer[Y]);g.__webglDepthbuffer&&i.deleteRenderbuffer(g.__webglDepthbuffer[Y])}else{if(Array.isArray(g.__webglFramebuffer))for(let Y=0;Y<g.__webglFramebuffer.length;Y++)i.deleteFramebuffer(g.__webglFramebuffer[Y]);else i.deleteFramebuffer(g.__webglFramebuffer);if(g.__webglDepthbuffer&&i.deleteRenderbuffer(g.__webglDepthbuffer),g.__webglMultisampledFramebuffer&&i.deleteFramebuffer(g.__webglMultisampledFramebuffer),g.__webglColorRenderbuffer)for(let Y=0;Y<g.__webglColorRenderbuffer.length;Y++)g.__webglColorRenderbuffer[Y]&&i.deleteRenderbuffer(g.__webglColorRenderbuffer[Y]);g.__webglDepthRenderbuffer&&i.deleteRenderbuffer(g.__webglDepthRenderbuffer)}let F=S.textures;for(let Y=0,j=F.length;Y<j;Y++){let tt=n.get(F[Y]);tt.__webglTexture&&(i.deleteTexture(tt.__webglTexture),a.memory.textures--),n.remove(F[Y])}n.remove(S)}let O=0;function H(){O=0}function X(){return O}function D(S){O=S}function B(){let S=O;return S>=s.maxTextures&&Tt("WebGLTextures: Trying to use "+S+" texture units while this GPU supports only "+s.maxTextures),O+=1,S}function V(S){let g=[];return g.push(S.wrapS),g.push(S.wrapT),g.push(S.wrapR||0),g.push(S.magFilter),g.push(S.minFilter),g.push(S.anisotropy),g.push(S.internalFormat),g.push(S.format),g.push(S.type),g.push(S.generateMipmaps),g.push(S.premultiplyAlpha),g.push(S.flipY),g.push(S.unpackAlignment),g.push(S.colorSpace),g.join()}function K(S,g){let F=n.get(S);if(S.isVideoTexture&&ee(S),S.isRenderTargetTexture===!1&&S.isExternalTexture!==!0&&S.version>0&&F.__version!==S.version){let Y=S.image;if(Y===null)Tt("WebGLRenderer: Texture marked for update but no image data found.");else if(Y.complete===!1)Tt("WebGLRenderer: Texture marked for update but image is incomplete");else{Et(F,S,g);return}}else S.isExternalTexture&&(F.__webglTexture=S.sourceTexture?S.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,F.__webglTexture,i.TEXTURE0+g)}function Q(S,g){let F=n.get(S);if(S.isRenderTargetTexture===!1&&S.version>0&&F.__version!==S.version){Et(F,S,g);return}else S.isExternalTexture&&(F.__webglTexture=S.sourceTexture?S.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,F.__webglTexture,i.TEXTURE0+g)}function it(S,g){let F=n.get(S);if(S.isRenderTargetTexture===!1&&S.version>0&&F.__version!==S.version){Et(F,S,g);return}e.bindTexture(i.TEXTURE_3D,F.__webglTexture,i.TEXTURE0+g)}function pt(S,g){let F=n.get(S);if(S.isCubeDepthTexture!==!0&&S.version>0&&F.__version!==S.version){Pt(F,S,g);return}e.bindTexture(i.TEXTURE_CUBE_MAP,F.__webglTexture,i.TEXTURE0+g)}let vt={[Ss]:i.REPEAT,[u1]:i.CLAMP_TO_EDGE,[bs]:i.MIRRORED_REPEAT},Ht={[Se]:i.NEAREST,[C0]:i.NEAREST_MIPMAP_NEAREST,[wi]:i.NEAREST_MIPMAP_LINEAR,[Te]:i.LINEAR,[js]:i.LINEAR_MIPMAP_NEAREST,[K1]:i.LINEAR_MIPMAP_LINEAR},Yt={[I0]:i.NEVER,[F0]:i.ALWAYS,[D0]:i.LESS,[Ur]:i.LEQUAL,[L0]:i.EQUAL,[Fr]:i.GEQUAL,[N0]:i.GREATER,[U0]:i.NOTEQUAL};function Nt(S,g){if(g.type===o1&&t.has("OES_texture_float_linear")===!1&&(g.magFilter===Te||g.magFilter===js||g.magFilter===wi||g.magFilter===K1||g.minFilter===Te||g.minFilter===js||g.minFilter===wi||g.minFilter===K1)&&Tt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(S,i.TEXTURE_WRAP_S,vt[g.wrapS]),i.texParameteri(S,i.TEXTURE_WRAP_T,vt[g.wrapT]),(S===i.TEXTURE_3D||S===i.TEXTURE_2D_ARRAY)&&i.texParameteri(S,i.TEXTURE_WRAP_R,vt[g.wrapR]),i.texParameteri(S,i.TEXTURE_MAG_FILTER,Ht[g.magFilter]),i.texParameteri(S,i.TEXTURE_MIN_FILTER,Ht[g.minFilter]),g.compareFunction&&(i.texParameteri(S,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(S,i.TEXTURE_COMPARE_FUNC,Yt[g.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(g.magFilter===Se||g.minFilter!==wi&&g.minFilter!==K1||g.type===o1&&t.has("OES_texture_float_linear")===!1)return;if(g.anisotropy>1||n.get(g).__currentAnisotropy){let F=t.get("EXT_texture_filter_anisotropic");i.texParameterf(S,F.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(g.anisotropy,s.getMaxAnisotropy())),n.get(g).__currentAnisotropy=g.anisotropy}}}function J(S,g){let F=!1;S.__webglInit===void 0&&(S.__webglInit=!0,g.addEventListener("dispose",I));let Y=g.source,j=m.get(Y);j===void 0&&(j={},m.set(Y,j));let tt=V(g);if(tt!==S.__cacheKey){j[tt]===void 0&&(j[tt]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,F=!0),j[tt].usedTimes++;let ot=j[S.__cacheKey];ot!==void 0&&(j[S.__cacheKey].usedTimes--,ot.usedTimes===0&&U(g)),S.__cacheKey=tt,S.__webglTexture=j[tt].texture}return F}function dt(S,g,F){return Math.floor(Math.floor(S/F)/g)}function st(S,g,F,Y){let tt=S.updateRanges;if(tt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,g.width,g.height,F,Y,g.data);else{tt.sort((_t,rt)=>_t.start-rt.start);let ot=0;for(let _t=1;_t<tt.length;_t++){let rt=tt[ot],et=tt[_t],Ct=rt.start+rt.count,Ut=dt(et.start,g.width,4),qt=dt(rt.start,g.width,4);et.start<=Ct+1&&Ut===qt&&dt(et.start+et.count-1,g.width,4)===Ut?rt.count=Math.max(rt.count,et.start+et.count-rt.start):(++ot,tt[ot]=et)}tt.length=ot+1;let W=e.getParameter(i.UNPACK_ROW_LENGTH),Z=e.getParameter(i.UNPACK_SKIP_PIXELS),ft=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,g.width);for(let _t=0,rt=tt.length;_t<rt;_t++){let et=tt[_t],Ct=Math.floor(et.start/4),Ut=Math.ceil(et.count/4),qt=Ct%g.width,C=Math.floor(Ct/g.width),nt=Ut,q=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,qt),e.pixelStorei(i.UNPACK_SKIP_ROWS,C),e.texSubImage2D(i.TEXTURE_2D,0,qt,C,nt,q,F,Y,g.data)}S.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,W),e.pixelStorei(i.UNPACK_SKIP_PIXELS,Z),e.pixelStorei(i.UNPACK_SKIP_ROWS,ft)}}function Et(S,g,F){let Y=i.TEXTURE_2D;(g.isDataArrayTexture||g.isCompressedArrayTexture)&&(Y=i.TEXTURE_2D_ARRAY),g.isData3DTexture&&(Y=i.TEXTURE_3D);let j=J(S,g),tt=g.source;e.bindTexture(Y,S.__webglTexture,i.TEXTURE0+F);let ot=n.get(tt);if(tt.version!==ot.__version||j===!0){if(e.activeTexture(i.TEXTURE0+F),(typeof ImageBitmap<"u"&&g.image instanceof ImageBitmap)===!1){let q=Gt.getPrimaries(Gt.workingColorSpace),mt=g.colorSpace===C1?null:Gt.getPrimaries(g.colorSpace),at=g.colorSpace===C1||q===mt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,g.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,g.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,at)}e.pixelStorei(i.UNPACK_ALIGNMENT,g.unpackAlignment);let Z=p(g.image,!1,s.maxTextureSize);Z=lt(g,Z);let ft=r.convert(g.format,g.colorSpace),_t=r.convert(g.type),rt=T(g.internalFormat,ft,_t,g.normalized,g.colorSpace,g.isVideoTexture);Nt(Y,g);let et,Ct=g.mipmaps,Ut=g.isVideoTexture!==!0,qt=ot.__version===void 0||j===!0,C=tt.dataReady,nt=E(g,Z);if(g.isDepthTexture)rt=R(g.format===$1,g.type),qt&&(Ut?e.texStorage2D(i.TEXTURE_2D,1,rt,Z.width,Z.height):e.texImage2D(i.TEXTURE_2D,0,rt,Z.width,Z.height,0,ft,_t,null));else if(g.isDataTexture)if(Ct.length>0){Ut&&qt&&e.texStorage2D(i.TEXTURE_2D,nt,rt,Ct[0].width,Ct[0].height);for(let q=0,mt=Ct.length;q<mt;q++)et=Ct[q],Ut?C&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,et.width,et.height,ft,_t,et.data):e.texImage2D(i.TEXTURE_2D,q,rt,et.width,et.height,0,ft,_t,et.data);g.generateMipmaps=!1}else Ut?(qt&&e.texStorage2D(i.TEXTURE_2D,nt,rt,Z.width,Z.height),C&&st(g,Z,ft,_t)):e.texImage2D(i.TEXTURE_2D,0,rt,Z.width,Z.height,0,ft,_t,Z.data);else if(g.isCompressedTexture)if(g.isCompressedArrayTexture){Ut&&qt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,nt,rt,Ct[0].width,Ct[0].height,Z.depth);for(let q=0,mt=Ct.length;q<mt;q++)if(et=Ct[q],g.format!==Qe)if(ft!==null)if(Ut){if(C)if(g.layerUpdates.size>0){let at=no(et.width,et.height,g.format,g.type);for(let $ of g.layerUpdates){let Mt=et.data.subarray($*at/et.data.BYTES_PER_ELEMENT,($+1)*at/et.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,$,et.width,et.height,1,ft,Mt)}g.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,et.width,et.height,Z.depth,ft,et.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,q,rt,et.width,et.height,Z.depth,0,et.data,0,0);else Tt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ut?C&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,et.width,et.height,Z.depth,ft,_t,et.data):e.texImage3D(i.TEXTURE_2D_ARRAY,q,rt,et.width,et.height,Z.depth,0,ft,_t,et.data)}else{Ut&&qt&&e.texStorage2D(i.TEXTURE_2D,nt,rt,Ct[0].width,Ct[0].height);for(let q=0,mt=Ct.length;q<mt;q++)et=Ct[q],g.format!==Qe?ft!==null?Ut?C&&e.compressedTexSubImage2D(i.TEXTURE_2D,q,0,0,et.width,et.height,ft,et.data):e.compressedTexImage2D(i.TEXTURE_2D,q,rt,et.width,et.height,0,et.data):Tt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ut?C&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,et.width,et.height,ft,_t,et.data):e.texImage2D(i.TEXTURE_2D,q,rt,et.width,et.height,0,ft,_t,et.data)}else if(g.isDataArrayTexture)if(Ut){if(qt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,nt,rt,Z.width,Z.height,Z.depth),C)if(g.layerUpdates.size>0){let q=no(Z.width,Z.height,g.format,g.type);for(let mt of g.layerUpdates){let at=Z.data.subarray(mt*q/Z.data.BYTES_PER_ELEMENT,(mt+1)*q/Z.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,mt,Z.width,Z.height,1,ft,_t,at)}g.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,ft,_t,Z.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,rt,Z.width,Z.height,Z.depth,0,ft,_t,Z.data);else if(g.isData3DTexture)Ut?(qt&&e.texStorage3D(i.TEXTURE_3D,nt,rt,Z.width,Z.height,Z.depth),C&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,ft,_t,Z.data)):e.texImage3D(i.TEXTURE_3D,0,rt,Z.width,Z.height,Z.depth,0,ft,_t,Z.data);else if(g.isFramebufferTexture){if(qt)if(Ut)e.texStorage2D(i.TEXTURE_2D,nt,rt,Z.width,Z.height);else{let q=Z.width,mt=Z.height;for(let at=0;at<nt;at++)e.texImage2D(i.TEXTURE_2D,at,rt,q,mt,0,ft,_t,null),q>>=1,mt>>=1}}else if(g.isHTMLTexture){if("texElementImage2D"in i){let q=i.canvas;if(q.hasAttribute("layoutsubtree")||q.setAttribute("layoutsubtree","true"),Z.parentNode!==q){q.appendChild(Z),f.add(g),q.onpaint=Dt=>{let de=Dt.changedElements;for(let Kt of f)de.includes(Kt.image)&&(Kt.needsUpdate=!0)},q.requestPaint();return}let mt=0,at=i.RGBA,$=i.RGBA,Mt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,mt,at,$,Mt,Z),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(Ct.length>0){if(Ut&&qt){let q=le(Ct[0]);e.texStorage2D(i.TEXTURE_2D,nt,rt,q.width,q.height)}for(let q=0,mt=Ct.length;q<mt;q++)et=Ct[q],Ut?C&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,ft,_t,et):e.texImage2D(i.TEXTURE_2D,q,rt,ft,_t,et);g.generateMipmaps=!1}else if(Ut){if(qt){let q=le(Z);e.texStorage2D(i.TEXTURE_2D,nt,rt,q.width,q.height)}C&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,ft,_t,Z)}else e.texImage2D(i.TEXTURE_2D,0,rt,ft,_t,Z);d(g)&&M(Y),ot.__version=tt.version,g.onUpdate&&g.onUpdate(g)}S.__version=g.version}function Pt(S,g,F){if(g.image.length!==6)return;let Y=J(S,g),j=g.source;e.bindTexture(i.TEXTURE_CUBE_MAP,S.__webglTexture,i.TEXTURE0+F);let tt=n.get(j);if(j.version!==tt.__version||Y===!0){e.activeTexture(i.TEXTURE0+F);let ot=Gt.getPrimaries(Gt.workingColorSpace),W=g.colorSpace===C1?null:Gt.getPrimaries(g.colorSpace),Z=g.colorSpace===C1||ot===W?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,g.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,g.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,g.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Z);let ft=g.isCompressedTexture||g.image[0].isCompressedTexture,_t=g.image[0]&&g.image[0].isDataTexture,rt=[];for(let $=0;$<6;$++)!ft&&!_t?rt[$]=p(g.image[$],!0,s.maxCubemapSize):rt[$]=_t?g.image[$].image:g.image[$],rt[$]=lt(g,rt[$]);let et=rt[0],Ct=r.convert(g.format,g.colorSpace),Ut=r.convert(g.type),qt=T(g.internalFormat,Ct,Ut,g.normalized,g.colorSpace),C=g.isVideoTexture!==!0,nt=tt.__version===void 0||Y===!0,q=j.dataReady,mt=E(g,et);Nt(i.TEXTURE_CUBE_MAP,g);let at;if(ft){C&&nt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,mt,qt,et.width,et.height);for(let $=0;$<6;$++){at=rt[$].mipmaps;for(let Mt=0;Mt<at.length;Mt++){let Dt=at[Mt];g.format!==Qe?Ct!==null?C?q&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+$,Mt,0,0,Dt.width,Dt.height,Ct,Dt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+$,Mt,qt,Dt.width,Dt.height,0,Dt.data):Tt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):C?q&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+$,Mt,0,0,Dt.width,Dt.height,Ct,Ut,Dt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+$,Mt,qt,Dt.width,Dt.height,0,Ct,Ut,Dt.data)}}}else{if(at=g.mipmaps,C&&nt){at.length>0&&mt++;let $=le(rt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,mt,qt,$.width,$.height)}for(let $=0;$<6;$++)if(_t){C?q&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+$,0,0,0,rt[$].width,rt[$].height,Ct,Ut,rt[$].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+$,0,qt,rt[$].width,rt[$].height,0,Ct,Ut,rt[$].data);for(let Mt=0;Mt<at.length;Mt++){let de=at[Mt].image[$].image;C?q&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+$,Mt+1,0,0,de.width,de.height,Ct,Ut,de.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+$,Mt+1,qt,de.width,de.height,0,Ct,Ut,de.data)}}else{C?q&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+$,0,0,0,Ct,Ut,rt[$]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+$,0,qt,Ct,Ut,rt[$]);for(let Mt=0;Mt<at.length;Mt++){let Dt=at[Mt];C?q&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+$,Mt+1,0,0,Ct,Ut,Dt.image[$]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+$,Mt+1,qt,Ct,Ut,Dt.image[$])}}}d(g)&&M(i.TEXTURE_CUBE_MAP),tt.__version=j.version,g.onUpdate&&g.onUpdate(g)}S.__version=g.version}function wt(S,g,F,Y,j,tt){let ot=r.convert(F.format,F.colorSpace),W=r.convert(F.type),Z=T(F.internalFormat,ot,W,F.normalized,F.colorSpace),ft=n.get(g),_t=n.get(F);if(_t.__renderTarget=g,!ft.__hasExternalTextures){let rt=Math.max(1,g.width>>tt),et=Math.max(1,g.height>>tt);j===i.TEXTURE_3D||j===i.TEXTURE_2D_ARRAY?e.texImage3D(j,tt,Z,rt,et,g.depth,0,ot,W,null):e.texImage2D(j,tt,Z,rt,et,0,ot,W,null)}e.bindFramebuffer(i.FRAMEBUFFER,S),Vt(g)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Y,j,_t.__webglTexture,0,_e(g)):(j===i.TEXTURE_2D||j>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Y,j,_t.__webglTexture,tt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function re(S,g,F){if(i.bindRenderbuffer(i.RENDERBUFFER,S),g.depthBuffer){let Y=g.depthTexture,j=Y&&Y.isDepthTexture?Y.type:null,tt=R(g.stencilBuffer,j),ot=g.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;Vt(g)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_e(g),tt,g.width,g.height):F?i.renderbufferStorageMultisample(i.RENDERBUFFER,_e(g),tt,g.width,g.height):i.renderbufferStorage(i.RENDERBUFFER,tt,g.width,g.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ot,i.RENDERBUFFER,S)}else{let Y=g.textures;for(let j=0;j<Y.length;j++){let tt=Y[j],ot=r.convert(tt.format,tt.colorSpace),W=r.convert(tt.type),Z=T(tt.internalFormat,ot,W,tt.normalized,tt.colorSpace);Vt(g)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_e(g),Z,g.width,g.height):F?i.renderbufferStorageMultisample(i.RENDERBUFFER,_e(g),Z,g.width,g.height):i.renderbufferStorage(i.RENDERBUFFER,Z,g.width,g.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function kt(S,g,F){let Y=g.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,S),!(g.depthTexture&&g.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let j=n.get(g.depthTexture);if(j.__renderTarget=g,(!j.__webglTexture||g.depthTexture.image.width!==g.width||g.depthTexture.image.height!==g.height)&&(g.depthTexture.image.width=g.width,g.depthTexture.image.height=g.height,g.depthTexture.needsUpdate=!0),Y){if(j.__webglInit===void 0&&(j.__webglInit=!0,g.depthTexture.addEventListener("dispose",I)),j.__webglTexture===void 0){j.__webglTexture=i.createTexture(),e.bindTexture(i.TEXTURE_CUBE_MAP,j.__webglTexture),Nt(i.TEXTURE_CUBE_MAP,g.depthTexture);let ft=r.convert(g.depthTexture.format),_t=r.convert(g.depthTexture.type),rt;g.depthTexture.format===f1?rt=i.DEPTH_COMPONENT24:g.depthTexture.format===$1&&(rt=i.DEPTH24_STENCIL8);for(let et=0;et<6;et++)i.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+et,0,rt,g.width,g.height,0,ft,_t,null)}}else K(g.depthTexture,0);let tt=j.__webglTexture,ot=_e(g),W=Y?i.TEXTURE_CUBE_MAP_POSITIVE_X+F:i.TEXTURE_2D,Z=g.depthTexture.format===$1?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(g.depthTexture.format===f1)Vt(g)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,W,tt,0,ot):i.framebufferTexture2D(i.FRAMEBUFFER,Z,W,tt,0);else if(g.depthTexture.format===$1)Vt(g)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,W,tt,0,ot):i.framebufferTexture2D(i.FRAMEBUFFER,Z,W,tt,0);else throw new Error("Unknown depthTexture format")}function Jt(S){let g=n.get(S),F=S.isWebGLCubeRenderTarget===!0;if(g.__boundDepthTexture!==S.depthTexture){let Y=S.depthTexture;if(g.__depthDisposeCallback&&g.__depthDisposeCallback(),Y){let j=()=>{delete g.__boundDepthTexture,delete g.__depthDisposeCallback,Y.removeEventListener("dispose",j)};Y.addEventListener("dispose",j),g.__depthDisposeCallback=j}g.__boundDepthTexture=Y}if(S.depthTexture&&!g.__autoAllocateDepthBuffer)if(F)for(let Y=0;Y<6;Y++)kt(g.__webglFramebuffer[Y],S,Y);else{let Y=S.texture.mipmaps;Y&&Y.length>0?kt(g.__webglFramebuffer[0],S,0):kt(g.__webglFramebuffer,S,0)}else if(F){g.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)if(e.bindFramebuffer(i.FRAMEBUFFER,g.__webglFramebuffer[Y]),g.__webglDepthbuffer[Y]===void 0)g.__webglDepthbuffer[Y]=i.createRenderbuffer(),re(g.__webglDepthbuffer[Y],S,!1);else{let j=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,tt=g.__webglDepthbuffer[Y];i.bindRenderbuffer(i.RENDERBUFFER,tt),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,tt)}}else{let Y=S.texture.mipmaps;if(Y&&Y.length>0?e.bindFramebuffer(i.FRAMEBUFFER,g.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,g.__webglFramebuffer),g.__webglDepthbuffer===void 0)g.__webglDepthbuffer=i.createRenderbuffer(),re(g.__webglDepthbuffer,S,!1);else{let j=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,tt=g.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,tt),i.framebufferRenderbuffer(i.FRAMEBUFFER,j,i.RENDERBUFFER,tt)}}e.bindFramebuffer(i.FRAMEBUFFER,null)}function ie(S,g,F){let Y=n.get(S);g!==void 0&&wt(Y.__webglFramebuffer,S,S.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),F!==void 0&&Jt(S)}function zt(S){let g=S.texture,F=n.get(S),Y=n.get(g);S.addEventListener("dispose",x);let j=S.textures,tt=S.isWebGLCubeRenderTarget===!0,ot=j.length>1;if(ot||(Y.__webglTexture===void 0&&(Y.__webglTexture=i.createTexture()),Y.__version=g.version,a.memory.textures++),tt){F.__webglFramebuffer=[];for(let W=0;W<6;W++)if(g.mipmaps&&g.mipmaps.length>0){F.__webglFramebuffer[W]=[];for(let Z=0;Z<g.mipmaps.length;Z++)F.__webglFramebuffer[W][Z]=i.createFramebuffer()}else F.__webglFramebuffer[W]=i.createFramebuffer()}else{if(g.mipmaps&&g.mipmaps.length>0){F.__webglFramebuffer=[];for(let W=0;W<g.mipmaps.length;W++)F.__webglFramebuffer[W]=i.createFramebuffer()}else F.__webglFramebuffer=i.createFramebuffer();if(ot)for(let W=0,Z=j.length;W<Z;W++){let ft=n.get(j[W]);ft.__webglTexture===void 0&&(ft.__webglTexture=i.createTexture(),a.memory.textures++)}if(S.samples>0&&Vt(S)===!1){F.__webglMultisampledFramebuffer=i.createFramebuffer(),F.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let W=0;W<j.length;W++){let Z=j[W];F.__webglColorRenderbuffer[W]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,F.__webglColorRenderbuffer[W]);let ft=r.convert(Z.format,Z.colorSpace),_t=r.convert(Z.type),rt=T(Z.internalFormat,ft,_t,Z.normalized,Z.colorSpace,S.isXRRenderTarget===!0),et=_e(S);i.renderbufferStorageMultisample(i.RENDERBUFFER,et,rt,S.width,S.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+W,i.RENDERBUFFER,F.__webglColorRenderbuffer[W])}i.bindRenderbuffer(i.RENDERBUFFER,null),S.depthBuffer&&(F.__webglDepthRenderbuffer=i.createRenderbuffer(),re(F.__webglDepthRenderbuffer,S,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(tt){e.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture),Nt(i.TEXTURE_CUBE_MAP,g);for(let W=0;W<6;W++)if(g.mipmaps&&g.mipmaps.length>0)for(let Z=0;Z<g.mipmaps.length;Z++)wt(F.__webglFramebuffer[W][Z],S,g,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+W,Z);else wt(F.__webglFramebuffer[W],S,g,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+W,0);d(g)&&M(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(ot){for(let W=0,Z=j.length;W<Z;W++){let ft=j[W],_t=n.get(ft),rt=i.TEXTURE_2D;(S.isWebGL3DRenderTarget||S.isWebGLArrayRenderTarget)&&(rt=S.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(rt,_t.__webglTexture),Nt(rt,ft),wt(F.__webglFramebuffer,S,ft,i.COLOR_ATTACHMENT0+W,rt,0),d(ft)&&M(rt)}e.unbindTexture()}else{let W=i.TEXTURE_2D;if((S.isWebGL3DRenderTarget||S.isWebGLArrayRenderTarget)&&(W=S.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(W,Y.__webglTexture),Nt(W,g),g.mipmaps&&g.mipmaps.length>0)for(let Z=0;Z<g.mipmaps.length;Z++)wt(F.__webglFramebuffer[Z],S,g,i.COLOR_ATTACHMENT0,W,Z);else wt(F.__webglFramebuffer,S,g,i.COLOR_ATTACHMENT0,W,0);d(g)&&M(W),e.unbindTexture()}S.depthBuffer&&Jt(S)}function ge(S){let g=S.textures;for(let F=0,Y=g.length;F<Y;F++){let j=g[F];if(d(j)){let tt=b(S),ot=n.get(j).__webglTexture;e.bindTexture(tt,ot),M(tt),e.unbindTexture()}}}let ae=[],ze=[];function P(S){if(S.samples>0){if(Vt(S)===!1){let g=S.textures,F=S.width,Y=S.height,j=i.COLOR_BUFFER_BIT,tt=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ot=n.get(S),W=g.length>1;if(W)for(let ft=0;ft<g.length;ft++)e.bindFramebuffer(i.FRAMEBUFFER,ot.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ft,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,ot.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ft,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,ot.__webglMultisampledFramebuffer);let Z=S.texture.mipmaps;Z&&Z.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ot.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ot.__webglFramebuffer);for(let ft=0;ft<g.length;ft++){if(S.resolveDepthBuffer&&(S.depthBuffer&&(j|=i.DEPTH_BUFFER_BIT),S.stencilBuffer&&S.resolveStencilBuffer&&(j|=i.STENCIL_BUFFER_BIT)),W){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ot.__webglColorRenderbuffer[ft]);let _t=n.get(g[ft]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,_t,0)}i.blitFramebuffer(0,0,F,Y,0,0,F,Y,j,i.NEAREST),l===!0&&(ae.length=0,ze.length=0,ae.push(i.COLOR_ATTACHMENT0+ft),S.depthBuffer&&S.resolveDepthBuffer===!1&&(ae.push(tt),ze.push(tt),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,ze)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ae))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),W)for(let ft=0;ft<g.length;ft++){e.bindFramebuffer(i.FRAMEBUFFER,ot.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ft,i.RENDERBUFFER,ot.__webglColorRenderbuffer[ft]);let _t=n.get(g[ft]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,ot.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ft,i.TEXTURE_2D,_t,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ot.__webglMultisampledFramebuffer)}else if(S.depthBuffer&&S.resolveDepthBuffer===!1&&l){let g=S.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[g])}}}function _e(S){return Math.min(s.maxSamples,S.samples)}function Vt(S){let g=n.get(S);return S.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&g.__useRenderToTexture!==!1}function ee(S){let g=a.render.frame;u.get(S)!==g&&(u.set(S,g),S.update())}function lt(S,g){let F=S.colorSpace,Y=S.format,j=S.type;return S.isCompressedTexture===!0||S.isVideoTexture===!0||F!==ei&&F!==C1&&(Gt.getTransfer(F)===Zt?(Y!==Qe||j!==Ze)&&Tt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):At("WebGLTextures: Unsupported texture color space:",F)),g}function le(S){return typeof HTMLImageElement<"u"&&S instanceof HTMLImageElement?(c.width=S.naturalWidth||S.width,c.height=S.naturalHeight||S.height):typeof VideoFrame<"u"&&S instanceof VideoFrame?(c.width=S.displayWidth,c.height=S.displayHeight):(c.width=S.width,c.height=S.height),c}this.allocateTextureUnit=B,this.resetTextureUnits=H,this.getTextureUnits=X,this.setTextureUnits=D,this.setTexture2D=K,this.setTexture2DArray=Q,this.setTexture3D=it,this.setTextureCube=pt,this.rebindTextures=ie,this.setupRenderTarget=zt,this.updateRenderTargetMipmap=ge,this.updateMultisampleRenderTarget=P,this.setupDepthRenderbuffer=Jt,this.setupFrameBufferTexture=wt,this.useMultisampledRTT=Vt,this.isReversedDepthBuffer=function(){return e.buffers.depth.getReversed()}}function R5(i,t){function e(n,s=C1){let r,a=Gt.getTransfer(s);if(n===Ze)return i.UNSIGNED_BYTE;if(n===tr)return i.UNSIGNED_SHORT_4_4_4_4;if(n===er)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Ha)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Wa)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Va)return i.BYTE;if(n===Ga)return i.SHORT;if(n===zn)return i.UNSIGNED_SHORT;if(n===Qs)return i.INT;if(n===a1)return i.UNSIGNED_INT;if(n===o1)return i.FLOAT;if(n===m1)return i.HALF_FLOAT;if(n===Xa)return i.ALPHA;if(n===qa)return i.RGB;if(n===Qe)return i.RGBA;if(n===f1)return i.DEPTH_COMPONENT;if(n===$1)return i.DEPTH_STENCIL;if(n===Ya)return i.RED;if(n===nr)return i.RED_INTEGER;if(n===j1)return i.RG;if(n===ir)return i.RG_INTEGER;if(n===sr)return i.RGBA_INTEGER;if(n===Ci||n===Ri||n===Pi||n===Ii)if(a===Zt)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ci)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ri)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Pi)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ii)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ci)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ri)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Pi)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ii)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===rr||n===ar||n===or||n===lr)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===rr)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ar)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===or)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===lr)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===cr||n===hr||n===ur||n===dr||n===fr||n===Di||n===pr)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===cr||n===hr)return a===Zt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ur)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===dr)return r.COMPRESSED_R11_EAC;if(n===fr)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Di)return r.COMPRESSED_RG11_EAC;if(n===pr)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===mr||n===gr||n===_r||n===xr||n===vr||n===yr||n===Mr||n===Sr||n===br||n===Tr||n===Er||n===Ar||n===wr||n===Cr)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===mr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===gr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===_r)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===xr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===vr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===yr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Mr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Sr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===br)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Tr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Er)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ar)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===wr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Cr)return a===Zt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Rr||n===Pr||n===Ir)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Rr)return a===Zt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Pr)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Ir)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Dr||n===Lr||n===Li||n===Nr)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Dr)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Lr)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Li)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Nr)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===kn?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var P5=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,I5=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,_o=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new pi(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new De({vertexShader:P5,fragmentShader:I5,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Oe(new vi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},xo=class extends s1{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,u=null,f=null,h=null,m=null,_=null,y=typeof XRWebGLBinding<"u",p=new _o,d={},M=e.getContextAttributes(),b=null,T=null,R=[],E=[],I=new It,x=null,A=new Re;A.viewport=new ue;let U=new Re;U.viewport=new ue;let w=[A,U],O=new Js,H=null,X=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(J){let dt=R[J];return dt===void 0&&(dt=new Ln,R[J]=dt),dt.getTargetRaySpace()},this.getControllerGrip=function(J){let dt=R[J];return dt===void 0&&(dt=new Ln,R[J]=dt),dt.getGripSpace()},this.getHand=function(J){let dt=R[J];return dt===void 0&&(dt=new Ln,R[J]=dt),dt.getHandSpace()};function D(J){let dt=E.indexOf(J.inputSource);if(dt===-1)return;let st=R[dt];st!==void 0&&(st.update(J.inputSource,J.frame,c||a),st.dispatchEvent({type:J.type,data:J.inputSource}))}function B(){s.removeEventListener("select",D),s.removeEventListener("selectstart",D),s.removeEventListener("selectend",D),s.removeEventListener("squeeze",D),s.removeEventListener("squeezestart",D),s.removeEventListener("squeezeend",D),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",V);for(let J=0;J<R.length;J++){let dt=E[J];dt!==null&&(E[J]=null,R[J].disconnect(dt))}H=null,X=null,p.reset();for(let J in d)delete d[J];t.setRenderTarget(b),m=null,h=null,f=null,s=null,T=null,Nt.stop(),n.isPresenting=!1,t.setPixelRatio(x),t.setSize(I.width,I.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(J){r=J,n.isPresenting===!0&&Tt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(J){o=J,n.isPresenting===!0&&Tt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(J){c=J},this.getBaseLayer=function(){return h!==null?h:m},this.getBinding=function(){return f===null&&y&&(f=new XRWebGLBinding(s,e)),f},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(J){if(s=J,s!==null){if(b=t.getRenderTarget(),s.addEventListener("select",D),s.addEventListener("selectstart",D),s.addEventListener("selectend",D),s.addEventListener("squeeze",D),s.addEventListener("squeezestart",D),s.addEventListener("squeezeend",D),s.addEventListener("end",B),s.addEventListener("inputsourceschange",V),M.xrCompatible!==!0&&await e.makeXRCompatible(),x=t.getPixelRatio(),t.getSize(I),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let st=null,Et=null,Pt=null;M.depth&&(Pt=M.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,st=M.stencil?$1:f1,Et=M.stencil?kn:a1);let wt={colorFormat:e.RGBA8,depthFormat:Pt,scaleFactor:r};f=this.getBinding(),h=f.createProjectionLayer(wt),s.updateRenderState({layers:[h]}),t.setPixelRatio(1),t.setSize(h.textureWidth,h.textureHeight,!1),T=new qe(h.textureWidth,h.textureHeight,{format:Qe,type:Ze,depthTexture:new w1(h.textureWidth,h.textureHeight,Et,void 0,void 0,void 0,void 0,void 0,void 0,st),stencilBuffer:M.stencil,colorSpace:t.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}else{let st={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,e,st),s.updateRenderState({baseLayer:m}),t.setPixelRatio(1),t.setSize(m.framebufferWidth,m.framebufferHeight,!1),T=new qe(m.framebufferWidth,m.framebufferHeight,{format:Qe,type:Ze,colorSpace:t.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),Nt.setContext(s),Nt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function V(J){for(let dt=0;dt<J.removed.length;dt++){let st=J.removed[dt],Et=E.indexOf(st);Et>=0&&(E[Et]=null,R[Et].disconnect(st))}for(let dt=0;dt<J.added.length;dt++){let st=J.added[dt],Et=E.indexOf(st);if(Et===-1){for(let wt=0;wt<R.length;wt++)if(wt>=E.length){E.push(st),Et=wt;break}else if(E[wt]===null){E[wt]=st,Et=wt;break}if(Et===-1)break}let Pt=R[Et];Pt&&Pt.connect(st)}}let K=new N,Q=new N;function it(J,dt,st){K.setFromMatrixPosition(dt.matrixWorld),Q.setFromMatrixPosition(st.matrixWorld);let Et=K.distanceTo(Q),Pt=dt.projectionMatrix.elements,wt=st.projectionMatrix.elements,re=Pt[14]/(Pt[10]-1),kt=Pt[14]/(Pt[10]+1),Jt=(Pt[9]+1)/Pt[5],ie=(Pt[9]-1)/Pt[5],zt=(Pt[8]-1)/Pt[0],ge=(wt[8]+1)/wt[0],ae=re*zt,ze=re*ge,P=Et/(-zt+ge),_e=P*-zt;if(dt.matrixWorld.decompose(J.position,J.quaternion,J.scale),J.translateX(_e),J.translateZ(P),J.matrixWorld.compose(J.position,J.quaternion,J.scale),J.matrixWorldInverse.copy(J.matrixWorld).invert(),Pt[10]===-1)J.projectionMatrix.copy(dt.projectionMatrix),J.projectionMatrixInverse.copy(dt.projectionMatrixInverse);else{let Vt=re+P,ee=kt+P,lt=ae-_e,le=ze+(Et-_e),S=Jt*kt/ee*Vt,g=ie*kt/ee*Vt;J.projectionMatrix.makePerspective(lt,le,S,g,Vt,ee),J.projectionMatrixInverse.copy(J.projectionMatrix).invert()}}function pt(J,dt){dt===null?J.matrixWorld.copy(J.matrix):J.matrixWorld.multiplyMatrices(dt.matrixWorld,J.matrix),J.matrixWorldInverse.copy(J.matrixWorld).invert()}this.updateCamera=function(J){if(s===null)return;let dt=J.near,st=J.far;p.texture!==null&&(p.depthNear>0&&(dt=p.depthNear),p.depthFar>0&&(st=p.depthFar)),O.near=U.near=A.near=dt,O.far=U.far=A.far=st,(H!==O.near||X!==O.far)&&(s.updateRenderState({depthNear:O.near,depthFar:O.far}),H=O.near,X=O.far),O.layers.mask=J.layers.mask|6,A.layers.mask=O.layers.mask&-5,U.layers.mask=O.layers.mask&-3;let Et=J.parent,Pt=O.cameras;pt(O,Et);for(let wt=0;wt<Pt.length;wt++)pt(Pt[wt],Et);Pt.length===2?it(O,A,U):O.projectionMatrix.copy(A.projectionMatrix),vt(J,O,Et)};function vt(J,dt,st){st===null?J.matrix.copy(dt.matrixWorld):(J.matrix.copy(st.matrixWorld),J.matrix.invert(),J.matrix.multiply(dt.matrixWorld)),J.matrix.decompose(J.position,J.quaternion,J.scale),J.updateMatrixWorld(!0),J.projectionMatrix.copy(dt.projectionMatrix),J.projectionMatrixInverse.copy(dt.projectionMatrixInverse),J.isPerspectiveCamera&&(J.fov=In*2*Math.atan(1/J.projectionMatrix.elements[5]),J.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(!(h===null&&m===null))return l},this.setFoveation=function(J){l=J,h!==null&&(h.fixedFoveation=J),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=J)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(O)},this.getCameraTexture=function(J){return d[J]};let Ht=null;function Yt(J,dt){if(u=dt.getViewerPose(c||a),_=dt,u!==null){let st=u.views;m!==null&&(t.setRenderTargetFramebuffer(T,m.framebuffer),t.setRenderTarget(T));let Et=!1;st.length!==O.cameras.length&&(O.cameras.length=0,Et=!0);for(let kt=0;kt<st.length;kt++){let Jt=st[kt],ie=null;if(m!==null)ie=m.getViewport(Jt);else{let ge=f.getViewSubImage(h,Jt);ie=ge.viewport,kt===0&&(t.setRenderTargetTextures(T,ge.colorTexture,ge.depthStencilTexture),t.setRenderTarget(T))}let zt=w[kt];zt===void 0&&(zt=new Re,zt.layers.enable(kt),zt.viewport=new ue,w[kt]=zt),zt.matrix.fromArray(Jt.transform.matrix),zt.matrix.decompose(zt.position,zt.quaternion,zt.scale),zt.projectionMatrix.fromArray(Jt.projectionMatrix),zt.projectionMatrixInverse.copy(zt.projectionMatrix).invert(),zt.viewport.set(ie.x,ie.y,ie.width,ie.height),kt===0&&(O.matrix.copy(zt.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),Et===!0&&O.cameras.push(zt)}let Pt=s.enabledFeatures;if(Pt&&Pt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){f=n.getBinding();let kt=f.getDepthInformation(st[0]);kt&&kt.isValid&&kt.texture&&p.init(kt,s.renderState)}if(Pt&&Pt.includes("camera-access")&&y){t.state.unbindTexture(),f=n.getBinding();for(let kt=0;kt<st.length;kt++){let Jt=st[kt].camera;if(Jt){let ie=d[Jt];ie||(ie=new pi,d[Jt]=ie);let zt=f.getCameraImage(Jt);ie.sourceTexture=zt}}}}for(let st=0;st<R.length;st++){let Et=E[st],Pt=R[st];Et!==null&&Pt!==void 0&&Pt.update(Et,dt,c||a)}Ht&&Ht(J,dt),dt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:dt}),_=null}let Nt=new g2;Nt.setAnimationLoop(Yt),this.setAnimationLoop=function(J){Ht=J},this.dispose=function(){}}},D5=new he,S2=new Rt;S2.set(-1,0,0,0,1,0,0,0,1);function L5(i,t){function e(p,d){p.matrixAutoUpdate===!0&&p.updateMatrix(),d.value.copy(p.matrix)}function n(p,d){d.color.getRGB(p.fogColor.value,Qa(i)),d.isFog?(p.fogNear.value=d.near,p.fogFar.value=d.far):d.isFogExp2&&(p.fogDensity.value=d.density)}function s(p,d,M,b,T){d.isNodeMaterial?d.uniformsNeedUpdate=!1:d.isMeshBasicMaterial?r(p,d):d.isMeshLambertMaterial?(r(p,d),d.envMap&&(p.envMapIntensity.value=d.envMapIntensity)):d.isMeshToonMaterial?(r(p,d),f(p,d)):d.isMeshPhongMaterial?(r(p,d),u(p,d),d.envMap&&(p.envMapIntensity.value=d.envMapIntensity)):d.isMeshStandardMaterial?(r(p,d),h(p,d),d.isMeshPhysicalMaterial&&m(p,d,T)):d.isMeshMatcapMaterial?(r(p,d),_(p,d)):d.isMeshDepthMaterial?r(p,d):d.isMeshDistanceMaterial?(r(p,d),y(p,d)):d.isMeshNormalMaterial?r(p,d):d.isLineBasicMaterial?(a(p,d),d.isLineDashedMaterial&&o(p,d)):d.isPointsMaterial?l(p,d,M,b):d.isSpriteMaterial?c(p,d):d.isShadowMaterial?(p.color.value.copy(d.color),p.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(p,d){p.opacity.value=d.opacity,d.color&&p.diffuse.value.copy(d.color),d.emissive&&p.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(p.map.value=d.map,e(d.map,p.mapTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,e(d.alphaMap,p.alphaMapTransform)),d.bumpMap&&(p.bumpMap.value=d.bumpMap,e(d.bumpMap,p.bumpMapTransform),p.bumpScale.value=d.bumpScale,d.side===Le&&(p.bumpScale.value*=-1)),d.normalMap&&(p.normalMap.value=d.normalMap,e(d.normalMap,p.normalMapTransform),p.normalScale.value.copy(d.normalScale),d.side===Le&&p.normalScale.value.negate()),d.displacementMap&&(p.displacementMap.value=d.displacementMap,e(d.displacementMap,p.displacementMapTransform),p.displacementScale.value=d.displacementScale,p.displacementBias.value=d.displacementBias),d.emissiveMap&&(p.emissiveMap.value=d.emissiveMap,e(d.emissiveMap,p.emissiveMapTransform)),d.specularMap&&(p.specularMap.value=d.specularMap,e(d.specularMap,p.specularMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest);let M=t.get(d),b=M.envMap,T=M.envMapRotation;b&&(p.envMap.value=b,p.envMapRotation.value.setFromMatrix4(D5.makeRotationFromEuler(T)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(S2),p.reflectivity.value=d.reflectivity,p.ior.value=d.ior,p.refractionRatio.value=d.refractionRatio),d.lightMap&&(p.lightMap.value=d.lightMap,p.lightMapIntensity.value=d.lightMapIntensity,e(d.lightMap,p.lightMapTransform)),d.aoMap&&(p.aoMap.value=d.aoMap,p.aoMapIntensity.value=d.aoMapIntensity,e(d.aoMap,p.aoMapTransform))}function a(p,d){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,d.map&&(p.map.value=d.map,e(d.map,p.mapTransform))}function o(p,d){p.dashSize.value=d.dashSize,p.totalSize.value=d.dashSize+d.gapSize,p.scale.value=d.scale}function l(p,d,M,b){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,p.size.value=d.size*M,p.scale.value=b*.5,d.map&&(p.map.value=d.map,e(d.map,p.uvTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,e(d.alphaMap,p.alphaMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest)}function c(p,d){p.diffuse.value.copy(d.color),p.opacity.value=d.opacity,p.rotation.value=d.rotation,d.map&&(p.map.value=d.map,e(d.map,p.mapTransform)),d.alphaMap&&(p.alphaMap.value=d.alphaMap,e(d.alphaMap,p.alphaMapTransform)),d.alphaTest>0&&(p.alphaTest.value=d.alphaTest)}function u(p,d){p.specular.value.copy(d.specular),p.shininess.value=Math.max(d.shininess,1e-4)}function f(p,d){d.gradientMap&&(p.gradientMap.value=d.gradientMap)}function h(p,d){p.metalness.value=d.metalness,d.metalnessMap&&(p.metalnessMap.value=d.metalnessMap,e(d.metalnessMap,p.metalnessMapTransform)),p.roughness.value=d.roughness,d.roughnessMap&&(p.roughnessMap.value=d.roughnessMap,e(d.roughnessMap,p.roughnessMapTransform)),d.envMap&&(p.envMapIntensity.value=d.envMapIntensity)}function m(p,d,M){p.ior.value=d.ior,d.sheen>0&&(p.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),p.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(p.sheenColorMap.value=d.sheenColorMap,e(d.sheenColorMap,p.sheenColorMapTransform)),d.sheenRoughnessMap&&(p.sheenRoughnessMap.value=d.sheenRoughnessMap,e(d.sheenRoughnessMap,p.sheenRoughnessMapTransform))),d.clearcoat>0&&(p.clearcoat.value=d.clearcoat,p.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(p.clearcoatMap.value=d.clearcoatMap,e(d.clearcoatMap,p.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,e(d.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(p.clearcoatNormalMap.value=d.clearcoatNormalMap,e(d.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Le&&p.clearcoatNormalScale.value.negate())),d.dispersion>0&&(p.dispersion.value=d.dispersion),d.iridescence>0&&(p.iridescence.value=d.iridescence,p.iridescenceIOR.value=d.iridescenceIOR,p.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(p.iridescenceMap.value=d.iridescenceMap,e(d.iridescenceMap,p.iridescenceMapTransform)),d.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=d.iridescenceThicknessMap,e(d.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),d.transmission>0&&(p.transmission.value=d.transmission,p.transmissionSamplerMap.value=M.texture,p.transmissionSamplerSize.value.set(M.width,M.height),d.transmissionMap&&(p.transmissionMap.value=d.transmissionMap,e(d.transmissionMap,p.transmissionMapTransform)),p.thickness.value=d.thickness,d.thicknessMap&&(p.thicknessMap.value=d.thicknessMap,e(d.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=d.attenuationDistance,p.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(p.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(p.anisotropyMap.value=d.anisotropyMap,e(d.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=d.specularIntensity,p.specularColor.value.copy(d.specularColor),d.specularColorMap&&(p.specularColorMap.value=d.specularColorMap,e(d.specularColorMap,p.specularColorMapTransform)),d.specularIntensityMap&&(p.specularIntensityMap.value=d.specularIntensityMap,e(d.specularIntensityMap,p.specularIntensityMapTransform))}function _(p,d){d.matcap&&(p.matcap.value=d.matcap)}function y(p,d){let M=t.get(d).light;p.referencePosition.value.setFromMatrixPosition(M.matrixWorld),p.nearDistance.value=M.shadow.camera.near,p.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function N5(i,t,e,n){let s={},r={},a=[],o=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(M,b){let T=b.program;n.uniformBlockBinding(M,T)}function c(M,b){let T=s[M.id];T===void 0&&(_(M),T=u(M),s[M.id]=T,M.addEventListener("dispose",p));let R=b.program;n.updateUBOMapping(M,R);let E=t.render.frame;r[M.id]!==E&&(h(M),r[M.id]=E)}function u(M){let b=f();M.__bindingPointIndex=b;let T=i.createBuffer(),R=M.__size,E=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,T),i.bufferData(i.UNIFORM_BUFFER,R,E),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,b,T),T}function f(){for(let M=0;M<o;M++)if(a.indexOf(M)===-1)return a.push(M),M;return At("WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(M){let b=s[M.id],T=M.uniforms,R=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,b);for(let E=0,I=T.length;E<I;E++){let x=Array.isArray(T[E])?T[E]:[T[E]];for(let A=0,U=x.length;A<U;A++){let w=x[A];if(m(w,E,A,R)===!0){let O=w.__offset,H=Array.isArray(w.value)?w.value:[w.value],X=0;for(let D=0;D<H.length;D++){let B=H[D],V=y(B);typeof B=="number"||typeof B=="boolean"?(w.__data[0]=B,i.bufferSubData(i.UNIFORM_BUFFER,O+X,w.__data)):B.isMatrix3?(w.__data[0]=B.elements[0],w.__data[1]=B.elements[1],w.__data[2]=B.elements[2],w.__data[3]=0,w.__data[4]=B.elements[3],w.__data[5]=B.elements[4],w.__data[6]=B.elements[5],w.__data[7]=0,w.__data[8]=B.elements[6],w.__data[9]=B.elements[7],w.__data[10]=B.elements[8],w.__data[11]=0):ArrayBuffer.isView(B)?w.__data.set(new B.constructor(B.buffer,B.byteOffset,w.__data.length)):(B.toArray(w.__data,X),X+=V.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,O,w.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function m(M,b,T,R){let E=M.value,I=b+"_"+T;if(R[I]===void 0)return typeof E=="number"||typeof E=="boolean"?R[I]=E:ArrayBuffer.isView(E)?R[I]=E.slice():R[I]=E.clone(),!0;{let x=R[I];if(typeof E=="number"||typeof E=="boolean"){if(x!==E)return R[I]=E,!0}else{if(ArrayBuffer.isView(E))return!0;if(x.equals(E)===!1)return x.copy(E),!0}}return!1}function _(M){let b=M.uniforms,T=0,R=16;for(let I=0,x=b.length;I<x;I++){let A=Array.isArray(b[I])?b[I]:[b[I]];for(let U=0,w=A.length;U<w;U++){let O=A[U],H=Array.isArray(O.value)?O.value:[O.value];for(let X=0,D=H.length;X<D;X++){let B=H[X],V=y(B),K=T%R,Q=K%V.boundary,it=K+Q;T+=Q,it!==0&&R-it<V.storage&&(T+=R-it),O.__data=new Float32Array(V.storage/Float32Array.BYTES_PER_ELEMENT),O.__offset=T,T+=V.storage}}}let E=T%R;return E>0&&(T+=R-E),M.__size=T,M.__cache={},this}function y(M){let b={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(b.boundary=4,b.storage=4):M.isVector2?(b.boundary=8,b.storage=8):M.isVector3||M.isColor?(b.boundary=16,b.storage=12):M.isVector4?(b.boundary=16,b.storage=16):M.isMatrix3?(b.boundary=48,b.storage=48):M.isMatrix4?(b.boundary=64,b.storage=64):M.isTexture?Tt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(b.boundary=16,b.storage=M.byteLength):Tt("WebGLRenderer: Unsupported uniform value type.",M),b}function p(M){let b=M.target;b.removeEventListener("dispose",p);let T=a.indexOf(b.__bindingPointIndex);a.splice(T,1),i.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function d(){for(let M in s)i.deleteBuffer(s[M]);a=[],s={},r={}}return{bind:l,update:c,dispose:d}}var U5=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),g1=null;function F5(){return g1===null&&(g1=new Rs(U5,16,16,j1,m1),g1.name="DFG_LUT",g1.minFilter=Te,g1.magFilter=Te,g1.wrapS=u1,g1.wrapT=u1,g1.generateMipmaps=!1,g1.needsUpdate=!0),g1}var Vr=class{constructor(t={}){let{canvas:e=O0(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:h=!1,outputBufferType:m=Ze}=t;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=a;let y=m,p=new Set([sr,ir,nr]),d=new Set([Ze,a1,zn,kn,tr,er]),M=new Uint32Array(4),b=new Int32Array(4),T=new N,R=null,E=null,I=[],x=[],A=null;this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=r1,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let U=this,w=!1,O=null;this._outputColorSpace=He;let H=0,X=0,D=null,B=-1,V=null,K=new ue,Q=new ue,it=null,pt=new Xt(0),vt=0,Ht=e.width,Yt=e.height,Nt=1,J=null,dt=null,st=new ue(0,0,Ht,Yt),Et=new ue(0,0,Ht,Yt),Pt=!1,wt=new hi,re=!1,kt=!1,Jt=new he,ie=new N,zt=new ue,ge={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ae=!1;function ze(){return D===null?Nt:1}let P=n;function _e(v,L){return e.getContext(v,L)}try{let v={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"184"}`),e.addEventListener("webglcontextlost",$,!1),e.addEventListener("webglcontextrestored",Mt,!1),e.addEventListener("webglcontextcreationerror",Dt,!1),P===null){let L="webgl2";if(P=_e(L,v),P===null)throw _e(L)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(v){throw At("WebGLRenderer: "+v.message),v}let Vt,ee,lt,le,S,g,F,Y,j,tt,ot,W,Z,ft,_t,rt,et,Ct,Ut,qt,C,nt,q;function mt(){Vt=new Hh(P),Vt.init(),C=new R5(P,Vt),ee=new Uh(P,Vt,t,C),lt=new w5(P,Vt),ee.reversedDepthBuffer&&h&&lt.buffers.depth.setReversed(!0),le=new qh(P),S=new f5,g=new C5(P,Vt,lt,S,ee,C,le),F=new Gh(U),Y=new K3(P),nt=new Lh(P,Y),j=new Wh(P,Y,le,nt),tt=new Zh(P,j,Y,nt,le),Ct=new Yh(P,ee,g),_t=new Fh(S),ot=new d5(U,F,Vt,ee,nt,_t),W=new L5(U,S),Z=new m5,ft=new M5(Vt),et=new Dh(U,F,lt,tt,_,l),rt=new A5(U,tt,ee),q=new N5(P,le,ee,lt),Ut=new Nh(P,Vt,le),qt=new Xh(P,Vt,le),le.programs=ot.programs,U.capabilities=ee,U.extensions=Vt,U.properties=S,U.renderLists=Z,U.shadowMap=rt,U.state=lt,U.info=le}mt(),y!==Ze&&(A=new Kh(y,e.width,e.height,s,r));let at=new xo(U,P);this.xr=at,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let v=Vt.get("WEBGL_lose_context");v&&v.loseContext()},this.forceContextRestore=function(){let v=Vt.get("WEBGL_lose_context");v&&v.restoreContext()},this.getPixelRatio=function(){return Nt},this.setPixelRatio=function(v){v!==void 0&&(Nt=v,this.setSize(Ht,Yt,!1))},this.getSize=function(v){return v.set(Ht,Yt)},this.setSize=function(v,L,G=!0){if(at.isPresenting){Tt("WebGLRenderer: Can't change size while VR device is presenting.");return}Ht=v,Yt=L,e.width=Math.floor(v*Nt),e.height=Math.floor(L*Nt),G===!0&&(e.style.width=v+"px",e.style.height=L+"px"),A!==null&&A.setSize(e.width,e.height),this.setViewport(0,0,v,L)},this.getDrawingBufferSize=function(v){return v.set(Ht*Nt,Yt*Nt).floor()},this.setDrawingBufferSize=function(v,L,G){Ht=v,Yt=L,Nt=G,e.width=Math.floor(v*G),e.height=Math.floor(L*G),this.setViewport(0,0,v,L)},this.setEffects=function(v){if(y===Ze){At("THREE.WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(v){for(let L=0;L<v.length;L++)if(v[L].isOutputPass===!0){Tt("THREE.WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}A.setEffects(v||[])},this.getCurrentViewport=function(v){return v.copy(K)},this.getViewport=function(v){return v.copy(st)},this.setViewport=function(v,L,G,z){v.isVector4?st.set(v.x,v.y,v.z,v.w):st.set(v,L,G,z),lt.viewport(K.copy(st).multiplyScalar(Nt).round())},this.getScissor=function(v){return v.copy(Et)},this.setScissor=function(v,L,G,z){v.isVector4?Et.set(v.x,v.y,v.z,v.w):Et.set(v,L,G,z),lt.scissor(Q.copy(Et).multiplyScalar(Nt).round())},this.getScissorTest=function(){return Pt},this.setScissorTest=function(v){lt.setScissorTest(Pt=v)},this.setOpaqueSort=function(v){J=v},this.setTransparentSort=function(v){dt=v},this.getClearColor=function(v){return v.copy(et.getClearColor())},this.setClearColor=function(){et.setClearColor(...arguments)},this.getClearAlpha=function(){return et.getClearAlpha()},this.setClearAlpha=function(){et.setClearAlpha(...arguments)},this.clear=function(v=!0,L=!0,G=!0){let z=0;if(v){let k=!1;if(D!==null){let ut=D.texture.format;k=p.has(ut)}if(k){let ut=D.texture.type,xt=d.has(ut),ht=et.getClearColor(),yt=et.getClearAlpha(),St=ht.r,Lt=ht.g,Ot=ht.b;xt?(M[0]=St,M[1]=Lt,M[2]=Ot,M[3]=yt,P.clearBufferuiv(P.COLOR,0,M)):(b[0]=St,b[1]=Lt,b[2]=Ot,b[3]=yt,P.clearBufferiv(P.COLOR,0,b))}else z|=P.COLOR_BUFFER_BIT}L&&(z|=P.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),G&&(z|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),z!==0&&P.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(v){v.setRenderer(this),O=v},this.dispose=function(){e.removeEventListener("webglcontextlost",$,!1),e.removeEventListener("webglcontextrestored",Mt,!1),e.removeEventListener("webglcontextcreationerror",Dt,!1),et.dispose(),Z.dispose(),ft.dispose(),S.dispose(),F.dispose(),tt.dispose(),nt.dispose(),q.dispose(),ot.dispose(),at.dispose(),at.removeEventListener("sessionstart",bo),at.removeEventListener("sessionend",To),tn.stop()};function $(v){v.preventDefault(),Ka("WebGLRenderer: Context Lost."),w=!0}function Mt(){Ka("WebGLRenderer: Context Restored."),w=!1;let v=le.autoReset,L=rt.enabled,G=rt.autoUpdate,z=rt.needsUpdate,k=rt.type;mt(),le.autoReset=v,rt.enabled=L,rt.autoUpdate=G,rt.needsUpdate=z,rt.type=k}function Dt(v){At("WebGLRenderer: A WebGL context could not be created. Reason: ",v.statusMessage)}function de(v){let L=v.target;L.removeEventListener("dispose",de),Kt(L)}function Kt(v){x1(v),S.remove(v)}function x1(v){let L=S.get(v).programs;L!==void 0&&(L.forEach(function(G){ot.releaseProgram(G)}),v.isShaderMaterial&&ot.releaseShaderCache(v))}this.renderBufferDirect=function(v,L,G,z,k,ut){L===null&&(L=ge);let xt=k.isMesh&&k.matrixWorld.determinant()<0,ht=D2(v,L,G,z,k);lt.setMaterial(z,xt);let yt=G.index,St=1;if(z.wireframe===!0){if(yt=j.getWireframeAttribute(G),yt===void 0)return;St=2}let Lt=G.drawRange,Ot=G.attributes.position,bt=Lt.start*St,$t=(Lt.start+Lt.count)*St;ut!==null&&(bt=Math.max(bt,ut.start*St),$t=Math.min($t,(ut.start+ut.count)*St)),yt!==null?(bt=Math.max(bt,0),$t=Math.min($t,yt.count)):Ot!=null&&(bt=Math.max(bt,0),$t=Math.min($t,Ot.count));let fe=$t-bt;if(fe<0||fe===1/0)return;nt.setup(k,z,ht,G,yt);let ce,Qt=Ut;if(yt!==null&&(ce=Y.get(yt),Qt=qt,Qt.setIndex(ce)),k.isMesh)z.wireframe===!0?(lt.setLineWidth(z.wireframeLinewidth*ze()),Qt.setMode(P.LINES)):Qt.setMode(P.TRIANGLES);else if(k.isLine){let Ae=z.linewidth;Ae===void 0&&(Ae=1),lt.setLineWidth(Ae*ze()),k.isLineSegments?Qt.setMode(P.LINES):k.isLineLoop?Qt.setMode(P.LINE_LOOP):Qt.setMode(P.LINE_STRIP)}else k.isPoints?Qt.setMode(P.POINTS):k.isSprite&&Qt.setMode(P.TRIANGLES);if(k.isBatchedMesh)if(Vt.get("WEBGL_multi_draw"))Qt.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else{let Ae=k._multiDrawStarts,gt=k._multiDrawCounts,ke=k._multiDrawCount,Wt=yt?Y.get(yt).bytesPerElement:1,Je=S.get(z).currentProgram.getUniforms();for(let c1=0;c1<ke;c1++)Je.setValue(P,"_gl_DrawID",c1),Qt.render(Ae[c1]/Wt,gt[c1])}else if(k.isInstancedMesh)Qt.renderInstances(bt,fe,k.count);else if(G.isInstancedBufferGeometry){let Ae=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,gt=Math.min(G.instanceCount,Ae);Qt.renderInstances(bt,fe,gt)}else Qt.render(bt,fe)};function l1(v,L,G){v.transparent===!0&&v.side===je&&v.forceSinglePass===!1?(v.side=Le,v.needsUpdate=!0,zi(v,L,G),v.side=E1,v.needsUpdate=!0,zi(v,L,G),v.side=je):zi(v,L,G)}this.compile=function(v,L,G=null){G===null&&(G=v),E=ft.get(G),E.init(L),x.push(E),G.traverseVisible(function(k){k.isLight&&k.layers.test(L.layers)&&(E.pushLight(k),k.castShadow&&E.pushShadow(k))}),v!==G&&v.traverseVisible(function(k){k.isLight&&k.layers.test(L.layers)&&(E.pushLight(k),k.castShadow&&E.pushShadow(k))}),E.setupLights();let z=new Set;return v.traverse(function(k){if(!(k.isMesh||k.isPoints||k.isLine||k.isSprite))return;let ut=k.material;if(ut)if(Array.isArray(ut))for(let xt=0;xt<ut.length;xt++){let ht=ut[xt];l1(ht,G,k),z.add(ht)}else l1(ut,G,k),z.add(ut)}),E=x.pop(),z},this.compileAsync=function(v,L,G=null){let z=this.compile(v,L,G);return new Promise(k=>{function ut(){if(z.forEach(function(xt){S.get(xt).currentProgram.isReady()&&z.delete(xt)}),z.size===0){k(v);return}setTimeout(ut,10)}Vt.get("KHR_parallel_shader_compile")!==null?ut():setTimeout(ut,10)})};let Yr=null;function P2(v){Yr&&Yr(v)}function bo(){tn.stop()}function To(){tn.start()}let tn=new g2;tn.setAnimationLoop(P2),typeof self<"u"&&tn.setContext(self),this.setAnimationLoop=function(v){Yr=v,at.setAnimationLoop(v),v===null?tn.stop():tn.start()},at.addEventListener("sessionstart",bo),at.addEventListener("sessionend",To),this.render=function(v,L){if(L!==void 0&&L.isCamera!==!0){At("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;O!==null&&O.renderStart(v,L);let G=at.enabled===!0&&at.isPresenting===!0,z=A!==null&&(D===null||G)&&A.begin(U,D);if(v.matrixWorldAutoUpdate===!0&&v.updateMatrixWorld(),L.parent===null&&L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),at.enabled===!0&&at.isPresenting===!0&&(A===null||A.isCompositing()===!1)&&(at.cameraAutoUpdate===!0&&at.updateCamera(L),L=at.getCamera()),v.isScene===!0&&v.onBeforeRender(U,v,L,D),E=ft.get(v,x.length),E.init(L),E.state.textureUnits=g.getTextureUnits(),x.push(E),Jt.multiplyMatrices(L.projectionMatrix,L.matrixWorldInverse),wt.setFromProjectionMatrix(Jt,i1,L.reversedDepth),kt=this.localClippingEnabled,re=_t.init(this.clippingPlanes,kt),R=Z.get(v,I.length),R.init(),I.push(R),at.enabled===!0&&at.isPresenting===!0){let xt=U.xr.getDepthSensingMesh();xt!==null&&Zr(xt,L,-1/0,U.sortObjects)}Zr(v,L,0,U.sortObjects),R.finish(),U.sortObjects===!0&&R.sort(J,dt),ae=at.enabled===!1||at.isPresenting===!1||at.hasDepthSensing()===!1,ae&&et.addToRenderList(R,v),this.info.render.frame++,re===!0&&_t.beginShadows();let k=E.state.shadowsArray;if(rt.render(k,v,L),re===!0&&_t.endShadows(),this.info.autoReset===!0&&this.info.reset(),(z&&A.hasRenderPass())===!1){let xt=R.opaque,ht=R.transmissive;if(E.setupLights(),L.isArrayCamera){let yt=L.cameras;if(ht.length>0)for(let St=0,Lt=yt.length;St<Lt;St++){let Ot=yt[St];Ao(xt,ht,v,Ot)}ae&&et.render(v);for(let St=0,Lt=yt.length;St<Lt;St++){let Ot=yt[St];Eo(R,v,Ot,Ot.viewport)}}else ht.length>0&&Ao(xt,ht,v,L),ae&&et.render(v),Eo(R,v,L)}D!==null&&X===0&&(g.updateMultisampleRenderTarget(D),g.updateRenderTargetMipmap(D)),z&&A.end(U),v.isScene===!0&&v.onAfterRender(U,v,L),nt.resetDefaultState(),B=-1,V=null,x.pop(),x.length>0?(E=x[x.length-1],g.setTextureUnits(E.state.textureUnits),re===!0&&_t.setGlobalState(U.clippingPlanes,E.state.camera)):E=null,I.pop(),I.length>0?R=I[I.length-1]:R=null,O!==null&&O.renderEnd()};function Zr(v,L,G,z){if(v.visible===!1)return;if(v.layers.test(L.layers)){if(v.isGroup)G=v.renderOrder;else if(v.isLOD)v.autoUpdate===!0&&v.update(L);else if(v.isLightProbeGrid)E.pushLightProbeGrid(v);else if(v.isLight)E.pushLight(v),v.castShadow&&E.pushShadow(v);else if(v.isSprite){if(!v.frustumCulled||wt.intersectsSprite(v)){z&&zt.setFromMatrixPosition(v.matrixWorld).applyMatrix4(Jt);let xt=tt.update(v),ht=v.material;ht.visible&&R.push(v,xt,ht,G,zt.z,null)}}else if((v.isMesh||v.isLine||v.isPoints)&&(!v.frustumCulled||wt.intersectsObject(v))){let xt=tt.update(v),ht=v.material;if(z&&(v.boundingSphere!==void 0?(v.boundingSphere===null&&v.computeBoundingSphere(),zt.copy(v.boundingSphere.center)):(xt.boundingSphere===null&&xt.computeBoundingSphere(),zt.copy(xt.boundingSphere.center)),zt.applyMatrix4(v.matrixWorld).applyMatrix4(Jt)),Array.isArray(ht)){let yt=xt.groups;for(let St=0,Lt=yt.length;St<Lt;St++){let Ot=yt[St],bt=ht[Ot.materialIndex];bt&&bt.visible&&R.push(v,xt,bt,G,zt.z,Ot)}}else ht.visible&&R.push(v,xt,ht,G,zt.z,null)}}let ut=v.children;for(let xt=0,ht=ut.length;xt<ht;xt++)Zr(ut[xt],L,G,z)}function Eo(v,L,G,z){let{opaque:k,transmissive:ut,transparent:xt}=v;E.setupLightsView(G),re===!0&&_t.setGlobalState(U.clippingPlanes,G),z&&lt.viewport(K.copy(z)),k.length>0&&Bi(k,L,G),ut.length>0&&Bi(ut,L,G),xt.length>0&&Bi(xt,L,G),lt.buffers.depth.setTest(!0),lt.buffers.depth.setMask(!0),lt.buffers.color.setMask(!0),lt.setPolygonOffset(!1)}function Ao(v,L,G,z){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;if(E.state.transmissionRenderTarget[z.id]===void 0){let bt=Vt.has("EXT_color_buffer_half_float")||Vt.has("EXT_color_buffer_float");E.state.transmissionRenderTarget[z.id]=new qe(1,1,{generateMipmaps:!0,type:bt?m1:Ze,minFilter:K1,samples:Math.max(4,ee.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Gt.workingColorSpace})}let ut=E.state.transmissionRenderTarget[z.id],xt=z.viewport||K;ut.setSize(xt.z*U.transmissionResolutionScale,xt.w*U.transmissionResolutionScale);let ht=U.getRenderTarget(),yt=U.getActiveCubeFace(),St=U.getActiveMipmapLevel();U.setRenderTarget(ut),U.getClearColor(pt),vt=U.getClearAlpha(),vt<1&&U.setClearColor(16777215,.5),U.clear(),ae&&et.render(G);let Lt=U.toneMapping;U.toneMapping=r1;let Ot=z.viewport;if(z.viewport!==void 0&&(z.viewport=void 0),E.setupLightsView(z),re===!0&&_t.setGlobalState(U.clippingPlanes,z),Bi(v,G,z),g.updateMultisampleRenderTarget(ut),g.updateRenderTargetMipmap(ut),Vt.has("WEBGL_multisampled_render_to_texture")===!1){let bt=!1;for(let $t=0,fe=L.length;$t<fe;$t++){let ce=L[$t],{object:Qt,geometry:Ae,material:gt,group:ke}=ce;if(gt.side===je&&Qt.layers.test(z.layers)){let Wt=gt.side;gt.side=Le,gt.needsUpdate=!0,wo(Qt,G,z,Ae,gt,ke),gt.side=Wt,gt.needsUpdate=!0,bt=!0}}bt===!0&&(g.updateMultisampleRenderTarget(ut),g.updateRenderTargetMipmap(ut))}U.setRenderTarget(ht,yt,St),U.setClearColor(pt,vt),Ot!==void 0&&(z.viewport=Ot),U.toneMapping=Lt}function Bi(v,L,G){let z=L.isScene===!0?L.overrideMaterial:null;for(let k=0,ut=v.length;k<ut;k++){let xt=v[k],{object:ht,geometry:yt,group:St}=xt,Lt=xt.material;Lt.allowOverride===!0&&z!==null&&(Lt=z),ht.layers.test(G.layers)&&wo(ht,L,G,yt,Lt,St)}}function wo(v,L,G,z,k,ut){v.onBeforeRender(U,L,G,z,k,ut),v.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,v.matrixWorld),v.normalMatrix.getNormalMatrix(v.modelViewMatrix),k.onBeforeRender(U,L,G,z,v,ut),k.transparent===!0&&k.side===je&&k.forceSinglePass===!1?(k.side=Le,k.needsUpdate=!0,U.renderBufferDirect(G,L,z,k,v,ut),k.side=E1,k.needsUpdate=!0,U.renderBufferDirect(G,L,z,k,v,ut),k.side=je):U.renderBufferDirect(G,L,z,k,v,ut),v.onAfterRender(U,L,G,z,k,ut)}function zi(v,L,G){L.isScene!==!0&&(L=ge);let z=S.get(v),k=E.state.lights,ut=E.state.shadowsArray,xt=k.state.version,ht=ot.getParameters(v,k.state,ut,L,G,E.state.lightProbeGridArray),yt=ot.getProgramCacheKey(ht),St=z.programs;z.environment=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?L.environment:null,z.fog=L.fog;let Lt=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap;z.envMap=F.get(v.envMap||z.environment,Lt),z.envMapRotation=z.environment!==null&&v.envMap===null?L.environmentRotation:v.envMapRotation,St===void 0&&(v.addEventListener("dispose",de),St=new Map,z.programs=St);let Ot=St.get(yt);if(Ot!==void 0){if(z.currentProgram===Ot&&z.lightsStateVersion===xt)return Ro(v,ht),Ot}else ht.uniforms=ot.getUniforms(v),O!==null&&v.isNodeMaterial&&O.build(v,G,ht),v.onBeforeCompile(ht,U),Ot=ot.acquireProgram(ht,yt),St.set(yt,Ot),z.uniforms=ht.uniforms;let bt=z.uniforms;return(!v.isShaderMaterial&&!v.isRawShaderMaterial||v.clipping===!0)&&(bt.clippingPlanes=_t.uniform),Ro(v,ht),z.needsLights=N2(v),z.lightsStateVersion=xt,z.needsLights&&(bt.ambientLightColor.value=k.state.ambient,bt.lightProbe.value=k.state.probe,bt.directionalLights.value=k.state.directional,bt.directionalLightShadows.value=k.state.directionalShadow,bt.spotLights.value=k.state.spot,bt.spotLightShadows.value=k.state.spotShadow,bt.rectAreaLights.value=k.state.rectArea,bt.ltc_1.value=k.state.rectAreaLTC1,bt.ltc_2.value=k.state.rectAreaLTC2,bt.pointLights.value=k.state.point,bt.pointLightShadows.value=k.state.pointShadow,bt.hemisphereLights.value=k.state.hemi,bt.directionalShadowMatrix.value=k.state.directionalShadowMatrix,bt.spotLightMatrix.value=k.state.spotLightMatrix,bt.spotLightMap.value=k.state.spotLightMap,bt.pointShadowMatrix.value=k.state.pointShadowMatrix),z.lightProbeGrid=E.state.lightProbeGridArray.length>0,z.currentProgram=Ot,z.uniformsList=null,Ot}function Co(v){if(v.uniformsList===null){let L=v.currentProgram.getUniforms();v.uniformsList=Hn.seqWithValue(L.seq,v.uniforms)}return v.uniformsList}function Ro(v,L){let G=S.get(v);G.outputColorSpace=L.outputColorSpace,G.batching=L.batching,G.batchingColor=L.batchingColor,G.instancing=L.instancing,G.instancingColor=L.instancingColor,G.instancingMorph=L.instancingMorph,G.skinning=L.skinning,G.morphTargets=L.morphTargets,G.morphNormals=L.morphNormals,G.morphColors=L.morphColors,G.morphTargetsCount=L.morphTargetsCount,G.numClippingPlanes=L.numClippingPlanes,G.numIntersection=L.numClipIntersection,G.vertexAlphas=L.vertexAlphas,G.vertexTangents=L.vertexTangents,G.toneMapping=L.toneMapping}function I2(v,L){if(v.length===0)return null;if(v.length===1)return v[0].texture!==null?v[0]:null;T.setFromMatrixPosition(L.matrixWorld);for(let G=0,z=v.length;G<z;G++){let k=v[G];if(k.texture!==null&&k.boundingBox.containsPoint(T))return k}return null}function D2(v,L,G,z,k){L.isScene!==!0&&(L=ge),g.resetTextureUnits();let ut=L.fog,xt=z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial?L.environment:null,ht=D===null?U.outputColorSpace:D.isXRRenderTarget===!0?D.texture.colorSpace:Gt.workingColorSpace,yt=z.isMeshStandardMaterial||z.isMeshLambertMaterial&&!z.envMap||z.isMeshPhongMaterial&&!z.envMap,St=F.get(z.envMap||xt,yt),Lt=z.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Ot=!!G.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),bt=!!G.morphAttributes.position,$t=!!G.morphAttributes.normal,fe=!!G.morphAttributes.color,ce=r1;z.toneMapped&&(D===null||D.isXRRenderTarget===!0)&&(ce=U.toneMapping);let Qt=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,Ae=Qt!==void 0?Qt.length:0,gt=S.get(z),ke=E.state.lights;if(re===!0&&(kt===!0||v!==V)){let ne=v===V&&z.id===B;_t.setState(z,v,ne)}let Wt=!1;z.version===gt.__version?(gt.needsLights&&gt.lightsStateVersion!==ke.state.version||gt.outputColorSpace!==ht||k.isBatchedMesh&&gt.batching===!1||!k.isBatchedMesh&&gt.batching===!0||k.isBatchedMesh&&gt.batchingColor===!0&&k.colorTexture===null||k.isBatchedMesh&&gt.batchingColor===!1&&k.colorTexture!==null||k.isInstancedMesh&&gt.instancing===!1||!k.isInstancedMesh&&gt.instancing===!0||k.isSkinnedMesh&&gt.skinning===!1||!k.isSkinnedMesh&&gt.skinning===!0||k.isInstancedMesh&&gt.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&gt.instancingColor===!1&&k.instanceColor!==null||k.isInstancedMesh&&gt.instancingMorph===!0&&k.morphTexture===null||k.isInstancedMesh&&gt.instancingMorph===!1&&k.morphTexture!==null||gt.envMap!==St||z.fog===!0&&gt.fog!==ut||gt.numClippingPlanes!==void 0&&(gt.numClippingPlanes!==_t.numPlanes||gt.numIntersection!==_t.numIntersection)||gt.vertexAlphas!==Lt||gt.vertexTangents!==Ot||gt.morphTargets!==bt||gt.morphNormals!==$t||gt.morphColors!==fe||gt.toneMapping!==ce||gt.morphTargetsCount!==Ae||!!gt.lightProbeGrid!=E.state.lightProbeGridArray.length>0)&&(Wt=!0):(Wt=!0,gt.__version=z.version);let Je=gt.currentProgram;Wt===!0&&(Je=zi(z,L,k),O&&z.isNodeMaterial&&O.onUpdateProgram(z,Je,gt));let c1=!1,R1=!1,pn=!1,te=Je.getUniforms(),pe=gt.uniforms;if(lt.useProgram(Je.program)&&(c1=!0,R1=!0,pn=!0),z.id!==B&&(B=z.id,R1=!0),gt.needsLights){let ne=I2(E.state.lightProbeGridArray,k);gt.lightProbeGrid!==ne&&(gt.lightProbeGrid=ne,R1=!0)}if(c1||V!==v){lt.buffers.depth.getReversed()&&v.reversedDepth!==!0&&(v._reversedDepth=!0,v.updateProjectionMatrix()),te.setValue(P,"projectionMatrix",v.projectionMatrix),te.setValue(P,"viewMatrix",v.matrixWorldInverse);let I1=te.map.cameraPosition;I1!==void 0&&I1.setValue(P,ie.setFromMatrixPosition(v.matrixWorld)),ee.logarithmicDepthBuffer&&te.setValue(P,"logDepthBufFC",2/(Math.log(v.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&te.setValue(P,"isOrthographic",v.isOrthographicCamera===!0),V!==v&&(V=v,R1=!0,pn=!0)}if(gt.needsLights&&(ke.state.directionalShadowMap.length>0&&te.setValue(P,"directionalShadowMap",ke.state.directionalShadowMap,g),ke.state.spotShadowMap.length>0&&te.setValue(P,"spotShadowMap",ke.state.spotShadowMap,g),ke.state.pointShadowMap.length>0&&te.setValue(P,"pointShadowMap",ke.state.pointShadowMap,g)),k.isSkinnedMesh){te.setOptional(P,k,"bindMatrix"),te.setOptional(P,k,"bindMatrixInverse");let ne=k.skeleton;ne&&(ne.boneTexture===null&&ne.computeBoneTexture(),te.setValue(P,"boneTexture",ne.boneTexture,g))}k.isBatchedMesh&&(te.setOptional(P,k,"batchingTexture"),te.setValue(P,"batchingTexture",k._matricesTexture,g),te.setOptional(P,k,"batchingIdTexture"),te.setValue(P,"batchingIdTexture",k._indirectTexture,g),te.setOptional(P,k,"batchingColorTexture"),k._colorsTexture!==null&&te.setValue(P,"batchingColorTexture",k._colorsTexture,g));let P1=G.morphAttributes;if((P1.position!==void 0||P1.normal!==void 0||P1.color!==void 0)&&Ct.update(k,G,Je),(R1||gt.receiveShadow!==k.receiveShadow)&&(gt.receiveShadow=k.receiveShadow,te.setValue(P,"receiveShadow",k.receiveShadow)),(z.isMeshStandardMaterial||z.isMeshLambertMaterial||z.isMeshPhongMaterial)&&z.envMap===null&&L.environment!==null&&(pe.envMapIntensity.value=L.environmentIntensity),pe.dfgLUT!==void 0&&(pe.dfgLUT.value=F5()),R1){if(te.setValue(P,"toneMappingExposure",U.toneMappingExposure),gt.needsLights&&L2(pe,pn),ut&&z.fog===!0&&W.refreshFogUniforms(pe,ut),W.refreshMaterialUniforms(pe,z,Nt,Yt,E.state.transmissionRenderTarget[v.id]),gt.needsLights&&gt.lightProbeGrid){let ne=gt.lightProbeGrid;pe.probesSH.value=ne.texture,pe.probesMin.value.copy(ne.boundingBox.min),pe.probesMax.value.copy(ne.boundingBox.max),pe.probesResolution.value.copy(ne.resolution)}Hn.upload(P,Co(gt),pe,g)}if(z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(Hn.upload(P,Co(gt),pe,g),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&te.setValue(P,"center",k.center),te.setValue(P,"modelViewMatrix",k.modelViewMatrix),te.setValue(P,"normalMatrix",k.normalMatrix),te.setValue(P,"modelMatrix",k.matrixWorld),z.uniformsGroups!==void 0){let ne=z.uniformsGroups;for(let I1=0,mn=ne.length;I1<mn;I1++){let Po=ne[I1];q.update(Po,Je),q.bind(Po,Je)}}return Je}function L2(v,L){v.ambientLightColor.needsUpdate=L,v.lightProbe.needsUpdate=L,v.directionalLights.needsUpdate=L,v.directionalLightShadows.needsUpdate=L,v.pointLights.needsUpdate=L,v.pointLightShadows.needsUpdate=L,v.spotLights.needsUpdate=L,v.spotLightShadows.needsUpdate=L,v.rectAreaLights.needsUpdate=L,v.hemisphereLights.needsUpdate=L}function N2(v){return v.isMeshLambertMaterial||v.isMeshToonMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isShadowMaterial||v.isShaderMaterial&&v.lights===!0}this.getActiveCubeFace=function(){return H},this.getActiveMipmapLevel=function(){return X},this.getRenderTarget=function(){return D},this.setRenderTargetTextures=function(v,L,G){let z=S.get(v);z.__autoAllocateDepthBuffer=v.resolveDepthBuffer===!1,z.__autoAllocateDepthBuffer===!1&&(z.__useRenderToTexture=!1),S.get(v.texture).__webglTexture=L,S.get(v.depthTexture).__webglTexture=z.__autoAllocateDepthBuffer?void 0:G,z.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(v,L){let G=S.get(v);G.__webglFramebuffer=L,G.__useDefaultFramebuffer=L===void 0};let U2=P.createFramebuffer();this.setRenderTarget=function(v,L=0,G=0){D=v,H=L,X=G;let z=null,k=!1,ut=!1;if(v){let ht=S.get(v);if(ht.__useDefaultFramebuffer!==void 0){lt.bindFramebuffer(P.FRAMEBUFFER,ht.__webglFramebuffer),K.copy(v.viewport),Q.copy(v.scissor),it=v.scissorTest,lt.viewport(K),lt.scissor(Q),lt.setScissorTest(it),B=-1;return}else if(ht.__webglFramebuffer===void 0)g.setupRenderTarget(v);else if(ht.__hasExternalTextures)g.rebindTextures(v,S.get(v.texture).__webglTexture,S.get(v.depthTexture).__webglTexture);else if(v.depthBuffer){let Lt=v.depthTexture;if(ht.__boundDepthTexture!==Lt){if(Lt!==null&&S.has(Lt)&&(v.width!==Lt.image.width||v.height!==Lt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");g.setupDepthRenderbuffer(v)}}let yt=v.texture;(yt.isData3DTexture||yt.isDataArrayTexture||yt.isCompressedArrayTexture)&&(ut=!0);let St=S.get(v).__webglFramebuffer;v.isWebGLCubeRenderTarget?(Array.isArray(St[L])?z=St[L][G]:z=St[L],k=!0):v.samples>0&&g.useMultisampledRTT(v)===!1?z=S.get(v).__webglMultisampledFramebuffer:Array.isArray(St)?z=St[G]:z=St,K.copy(v.viewport),Q.copy(v.scissor),it=v.scissorTest}else K.copy(st).multiplyScalar(Nt).floor(),Q.copy(Et).multiplyScalar(Nt).floor(),it=Pt;if(G!==0&&(z=U2),lt.bindFramebuffer(P.FRAMEBUFFER,z)&&lt.drawBuffers(v,z),lt.viewport(K),lt.scissor(Q),lt.setScissorTest(it),k){let ht=S.get(v.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+L,ht.__webglTexture,G)}else if(ut){let ht=L;for(let yt=0;yt<v.textures.length;yt++){let St=S.get(v.textures[yt]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+yt,St.__webglTexture,G,ht)}}else if(v!==null&&G!==0){let ht=S.get(v.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,ht.__webglTexture,G)}B=-1},this.readRenderTargetPixels=function(v,L,G,z,k,ut,xt,ht=0){if(!(v&&v.isWebGLRenderTarget)){At("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let yt=S.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&xt!==void 0&&(yt=yt[xt]),yt){lt.bindFramebuffer(P.FRAMEBUFFER,yt);try{let St=v.textures[ht],Lt=St.format,Ot=St.type;if(v.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+ht),!ee.textureFormatReadable(Lt)){At("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ee.textureTypeReadable(Ot)){At("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}L>=0&&L<=v.width-z&&G>=0&&G<=v.height-k&&P.readPixels(L,G,z,k,C.convert(Lt),C.convert(Ot),ut)}finally{let St=D!==null?S.get(D).__webglFramebuffer:null;lt.bindFramebuffer(P.FRAMEBUFFER,St)}}},this.readRenderTargetPixelsAsync=async function(v,L,G,z,k,ut,xt,ht=0){if(!(v&&v.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let yt=S.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&xt!==void 0&&(yt=yt[xt]),yt)if(L>=0&&L<=v.width-z&&G>=0&&G<=v.height-k){lt.bindFramebuffer(P.FRAMEBUFFER,yt);let St=v.textures[ht],Lt=St.format,Ot=St.type;if(v.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+ht),!ee.textureFormatReadable(Lt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ee.textureTypeReadable(Ot))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let bt=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,bt),P.bufferData(P.PIXEL_PACK_BUFFER,ut.byteLength,P.STREAM_READ),P.readPixels(L,G,z,k,C.convert(Lt),C.convert(Ot),0);let $t=D!==null?S.get(D).__webglFramebuffer:null;lt.bindFramebuffer(P.FRAMEBUFFER,$t);let fe=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await z0(P,fe,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,bt),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,ut),P.deleteBuffer(bt),P.deleteSync(fe),ut}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(v,L=null,G=0){let z=Math.pow(2,-G),k=Math.floor(v.image.width*z),ut=Math.floor(v.image.height*z),xt=L!==null?L.x:0,ht=L!==null?L.y:0;g.setTexture2D(v,0),P.copyTexSubImage2D(P.TEXTURE_2D,G,0,0,xt,ht,k,ut),lt.unbindTexture()};let F2=P.createFramebuffer(),O2=P.createFramebuffer();this.copyTextureToTexture=function(v,L,G=null,z=null,k=0,ut=0){let xt,ht,yt,St,Lt,Ot,bt,$t,fe,ce=v.isCompressedTexture?v.mipmaps[ut]:v.image;if(G!==null)xt=G.max.x-G.min.x,ht=G.max.y-G.min.y,yt=G.isBox3?G.max.z-G.min.z:1,St=G.min.x,Lt=G.min.y,Ot=G.isBox3?G.min.z:0;else{let pe=Math.pow(2,-k);xt=Math.floor(ce.width*pe),ht=Math.floor(ce.height*pe),v.isDataArrayTexture?yt=ce.depth:v.isData3DTexture?yt=Math.floor(ce.depth*pe):yt=1,St=0,Lt=0,Ot=0}z!==null?(bt=z.x,$t=z.y,fe=z.z):(bt=0,$t=0,fe=0);let Qt=C.convert(L.format),Ae=C.convert(L.type),gt;L.isData3DTexture?(g.setTexture3D(L,0),gt=P.TEXTURE_3D):L.isDataArrayTexture||L.isCompressedArrayTexture?(g.setTexture2DArray(L,0),gt=P.TEXTURE_2D_ARRAY):(g.setTexture2D(L,0),gt=P.TEXTURE_2D),lt.activeTexture(P.TEXTURE0),lt.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,L.flipY),lt.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,L.premultiplyAlpha),lt.pixelStorei(P.UNPACK_ALIGNMENT,L.unpackAlignment);let ke=lt.getParameter(P.UNPACK_ROW_LENGTH),Wt=lt.getParameter(P.UNPACK_IMAGE_HEIGHT),Je=lt.getParameter(P.UNPACK_SKIP_PIXELS),c1=lt.getParameter(P.UNPACK_SKIP_ROWS),R1=lt.getParameter(P.UNPACK_SKIP_IMAGES);lt.pixelStorei(P.UNPACK_ROW_LENGTH,ce.width),lt.pixelStorei(P.UNPACK_IMAGE_HEIGHT,ce.height),lt.pixelStorei(P.UNPACK_SKIP_PIXELS,St),lt.pixelStorei(P.UNPACK_SKIP_ROWS,Lt),lt.pixelStorei(P.UNPACK_SKIP_IMAGES,Ot);let pn=v.isDataArrayTexture||v.isData3DTexture,te=L.isDataArrayTexture||L.isData3DTexture;if(v.isDepthTexture){let pe=S.get(v),P1=S.get(L),ne=S.get(pe.__renderTarget),I1=S.get(P1.__renderTarget);lt.bindFramebuffer(P.READ_FRAMEBUFFER,ne.__webglFramebuffer),lt.bindFramebuffer(P.DRAW_FRAMEBUFFER,I1.__webglFramebuffer);for(let mn=0;mn<yt;mn++)pn&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,S.get(v).__webglTexture,k,Ot+mn),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,S.get(L).__webglTexture,ut,fe+mn)),P.blitFramebuffer(St,Lt,xt,ht,bt,$t,xt,ht,P.DEPTH_BUFFER_BIT,P.NEAREST);lt.bindFramebuffer(P.READ_FRAMEBUFFER,null),lt.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(k!==0||v.isRenderTargetTexture||S.has(v)){let pe=S.get(v),P1=S.get(L);lt.bindFramebuffer(P.READ_FRAMEBUFFER,F2),lt.bindFramebuffer(P.DRAW_FRAMEBUFFER,O2);for(let ne=0;ne<yt;ne++)pn?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,pe.__webglTexture,k,Ot+ne):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,pe.__webglTexture,k),te?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P1.__webglTexture,ut,fe+ne):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,P1.__webglTexture,ut),k!==0?P.blitFramebuffer(St,Lt,xt,ht,bt,$t,xt,ht,P.COLOR_BUFFER_BIT,P.NEAREST):te?P.copyTexSubImage3D(gt,ut,bt,$t,fe+ne,St,Lt,xt,ht):P.copyTexSubImage2D(gt,ut,bt,$t,St,Lt,xt,ht);lt.bindFramebuffer(P.READ_FRAMEBUFFER,null),lt.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else te?v.isDataTexture||v.isData3DTexture?P.texSubImage3D(gt,ut,bt,$t,fe,xt,ht,yt,Qt,Ae,ce.data):L.isCompressedArrayTexture?P.compressedTexSubImage3D(gt,ut,bt,$t,fe,xt,ht,yt,Qt,ce.data):P.texSubImage3D(gt,ut,bt,$t,fe,xt,ht,yt,Qt,Ae,ce):v.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,ut,bt,$t,xt,ht,Qt,Ae,ce.data):v.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,ut,bt,$t,ce.width,ce.height,Qt,ce.data):P.texSubImage2D(P.TEXTURE_2D,ut,bt,$t,xt,ht,Qt,Ae,ce);lt.pixelStorei(P.UNPACK_ROW_LENGTH,ke),lt.pixelStorei(P.UNPACK_IMAGE_HEIGHT,Wt),lt.pixelStorei(P.UNPACK_SKIP_PIXELS,Je),lt.pixelStorei(P.UNPACK_SKIP_ROWS,c1),lt.pixelStorei(P.UNPACK_SKIP_IMAGES,R1),ut===0&&L.generateMipmaps&&P.generateMipmap(gt),lt.unbindTexture()},this.initRenderTarget=function(v){S.get(v).__webglFramebuffer===void 0&&g.setupRenderTarget(v)},this.initTexture=function(v){v.isCubeTexture?g.setTextureCube(v,0):v.isData3DTexture?g.setTexture3D(v,0):v.isDataArrayTexture||v.isCompressedArrayTexture?g.setTexture2DArray(v,0):g.setTexture2D(v,0),lt.unbindTexture()},this.resetState=function(){H=0,X=0,D=null,lt.reset(),nt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return i1}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Gt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Gt._getUnpackColorSpace()}};var b2={type:"change"},yo={type:"start"},E2={type:"end"},Wr=new H1,T2=new $e,B5=Math.cos(70*ja.DEG2RAD),ye=new N,Be=2*Math.PI,jt={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},vo=1e-6,Xr=class extends bi{constructor(t,e=null){super(t,e),this.state=jt.NONE,this.target=new N,this.cursor=new N,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Y1.ROTATE,MIDDLE:Y1.DOLLY,RIGHT:Y1.PAN},this.touches={ONE:Z1.ROTATE,TWO:Z1.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new N,this._lastQuaternion=new Xe,this._lastTargetPosition=new N,this._quat=new Xe().setFromUnitVectors(t.up,new N(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new On,this._sphericalDelta=new On,this._scale=1,this._panOffset=new N,this._rotateStart=new It,this._rotateEnd=new It,this._rotateDelta=new It,this._panStart=new It,this._panEnd=new It,this._panDelta=new It,this._dollyStart=new It,this._dollyEnd=new It,this._dollyDelta=new It,this._dollyDirection=new N,this._mouse=new It,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=k5.bind(this),this._onPointerDown=z5.bind(this),this._onPointerUp=V5.bind(this),this._onContextMenu=Z5.bind(this),this._onMouseWheel=W5.bind(this),this._onKeyDown=X5.bind(this),this._onTouchStart=q5.bind(this),this._onTouchMove=Y5.bind(this),this._onMouseDown=G5.bind(this),this._onMouseMove=H5.bind(this),this._interceptControlDown=J5.bind(this),this._interceptControlUp=K5.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(t){this._cursorStyle=t,t==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction=""}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(b2),this.update(),this.state=jt.NONE}pan(t,e){this._pan(t,e),this.update()}dollyIn(t){this._dollyIn(t),this.update()}dollyOut(t){this._dollyOut(t),this.update()}rotateLeft(t){this._rotateLeft(t),this.update()}rotateUp(t){this._rotateUp(t),this.update()}update(t=null){let e=this.object.position;ye.copy(e).sub(this.target),ye.applyQuaternion(this._quat),this._spherical.setFromVector3(ye),this.autoRotate&&this.state===jt.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Be:n>Math.PI&&(n-=Be),s<-Math.PI?s+=Be:s>Math.PI&&(s-=Be),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let a=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=a!=this._spherical.radius}if(ye.setFromSpherical(this._spherical),ye.applyQuaternion(this._quatInverse),e.copy(this.target).add(ye),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let a=null;if(this.object.isPerspectiveCamera){let o=ye.length();a=this._clampDistance(o*this._scale);let l=o-a;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let o=new N(this._mouse.x,this._mouse.y,0);o.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new N(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(o),this.object.updateMatrixWorld(),a=ye.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;a!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(a).add(this.object.position):(Wr.origin.copy(this.object.position),Wr.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Wr.direction))<B5?this.object.lookAt(this.target):(T2.setFromNormalAndCoplanarPoint(this.object.up,this.target),Wr.intersectPlane(T2,this.target))))}else if(this.object.isOrthographicCamera){let a=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),a!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>vo||8*(1-this._lastQuaternion.dot(this.object.quaternion))>vo||this._lastTargetPosition.distanceToSquared(this.target)>vo?(this.dispatchEvent(b2),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Be/60*this.autoRotateSpeed*t:Be/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){ye.setFromMatrixColumn(e,0),ye.multiplyScalar(-t),this._panOffset.add(ye)}_panUp(t,e){this.screenSpacePanning===!0?ye.setFromMatrixColumn(e,1):(ye.setFromMatrixColumn(e,0),ye.crossVectors(this.object.up,ye)),ye.multiplyScalar(t),this._panOffset.add(ye)}_pan(t,e){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;ye.copy(s).sub(this.target);let r=ye.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/n.clientHeight,this.object.matrix),this._panUp(2*e*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=t-n.left,r=e-n.top,a=n.width,o=n.height;this._mouse.x=s/a*2-1,this._mouse.y=-(r/o)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientX),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Be*this._rotateDelta.x/e.clientHeight),this._rotateUp(Be*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(Be*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-Be*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(Be*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-Be*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panStart.set(n,s)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let n=this._getSecondPointerPosition(t),s=.5*(t.pageX+n.x),r=.5*(t.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Be*this._rotateDelta.x/e.clientHeight),this._rotateUp(Be*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),n=.5*(t.pageX+e.x),s=.5*(t.pageY+e.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),n=t.pageX-e.x,s=t.pageY-e.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let a=(t.pageX+e.x)*.5,o=(t.pageY+e.y)*.5;this._updateZoomParameters(a,o)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new It,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,n={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function z5(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function k5(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function V5(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(E2),this.state=jt.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function G5(i){let t;switch(i.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case Y1.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=jt.DOLLY;break;case Y1.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=jt.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=jt.ROTATE}break;case Y1.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=jt.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=jt.PAN}break;default:this.state=jt.NONE}this.state!==jt.NONE&&this.dispatchEvent(yo)}function H5(i){switch(this.state){case jt.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case jt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case jt.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function W5(i){this.enabled===!1||this.enableZoom===!1||this.state!==jt.NONE||(i.preventDefault(),this.dispatchEvent(yo),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(E2))}function X5(i){this.enabled!==!1&&this._handleKeyDown(i)}function q5(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Z1.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=jt.TOUCH_ROTATE;break;case Z1.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=jt.TOUCH_PAN;break;default:this.state=jt.NONE}break;case 2:switch(this.touches.TWO){case Z1.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=jt.TOUCH_DOLLY_PAN;break;case Z1.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=jt.TOUCH_DOLLY_ROTATE;break;default:this.state=jt.NONE}break;default:this.state=jt.NONE}this.state!==jt.NONE&&this.dispatchEvent(yo)}function Y5(i){switch(this._trackPointer(i),this.state){case jt.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case jt.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case jt.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case jt.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=jt.NONE}}function Z5(i){this.enabled!==!1&&i.preventDefault()}function J5(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function K5(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var Mo={name:"hussain-sagar",type:"",center:[17.425,78.4745],sizeM:2800,count:3533,source:"Footprints: Overture Maps buildings 2026-11-18.0 (OpenStreetMap contributors, ODbL 1.0). Heights: published values and floor counts from the landmark tables, otherwise the Google Open Buildings 2.5D Temporal (2023) median over each footprint (Google offers it under CC BY 4.0 or ODbL 1.0; used here under ODbL 1.0). UT-GLOBUS (CC BY 4.0) is a cross-check only.",heightsNote:"Building heights from Google Open Buildings 2.5D (2023) were checked against NASA ICESat-2 laser returns on 127 buildings (116 in Jubilee Hills and HITEC City-Madhapur, 11 in Gachibowli-IIIT). For buildings under about 40 m the median difference is about 3 m, three quarters are within 5 m, and the dataset reads slightly low, by about 1 m. The dataset cannot show heights above about 98 m. The Hussain Sagar\u2013Necklace Road area had too few laser crossings (5 buildings under 40 m without bridged ground) to be assessed. For towers, Open Buildings 2.5D under-reads and tops out near 98 m. Landmark heights are a best estimate from a stated ladder: published value, floor count times a use-based storey height, then the Open Buildings median. They are not individually laser-verified. Heights are as measured in 2023; buildings under construction then are shown at the height they had reached.",heightTiers:["published","floors","ob25d","ob25d-unverified","fill"],heightTierCounts:{published:0,floors:0,ob25d:2916,"ob25d-unverified":11,fill:606},licence:{licence:"ODbL-1.0",licenceUri:"https://opendatacommons.org/licenses/odbl/1-0/",treatedAs:"Derivative Database (ODbL \xA74.4). Whether an export like this is a Derivative Database or a Produced Work under \xA74.5 is arguable; we adopt the stricter reading so the question does not need settling before the data can be used.",notice:"Contains information from Overture Maps Foundation, which is made available here under the Open Database License (ODbL).",upstream:["\xA9 OpenStreetMap contributors, available under the Open Database License (ODbL).","Microsoft Global ML Building Footprints \u2014 CDLA-Permissive-2.0 at source, redistributed under ODbL within the Overture buildings theme.","Google Open Buildings \u2014 DUAL-LICENSED CC BY 4.0 or ODbL v1.0, at the user's election; we elect ODbL.","Building heights: Google Open Buildings 2.5D Temporal (2023) \u2014 same dual licence (CC BY 4.0 or ODbL v1.0); taken direct, and we elect ODbL."],shareAlike:"This export and any Derivative Database made from it must be offered under ODbL-1.0, a later version, or a compatible licence (\xA74.4).",access:"The entire Derivative Database is available free, online, in machine-readable form at the URL it is served from \u2014 so \xA74.6 is satisfied by the export itself; no separate alteration file exists or is needed.",restrictions:"none \u2014 static files, no authentication, no rate limiting, no technological restriction (\xA74.7).",disclaimer:"A compliance posture implemented in code, not legal advice. Formal review precedes any production or commercial deployment."},b:[[16,1359.2,-213.8,1367,-200.6,1361.6,-197.4,1353.8,-210.6],[2.5,-1061.1,-932.1,-1075.3,-927.2,-1077.2,-932.6,-1063,-937.6],[7.5,1040.4,-945.3,1032.4,-941.3,1030.6,-944.8,1038.6,-948.8],[2.5,-32.5,1180,-30.1,1182.9,-36.7,1188.1,-39,1185.2],[2.5,1329.6,238.8,1325,241.1,1323.1,237.1,1327.6,234.9],[9,1245.3,-1061,1247.6,-1056.2,1238.8,-1051.9,1236.5,-1056.7],[8,1344.4,738.6,1333.5,745.6,1327.7,736.7,1338.6,729.7],[19.5,1188.3,763.8,1184.6,770.4,1175.4,758.6,1181.7,753.7],[6,1084.6,-664.8,1087.6,-652.6,1064.9,-647,1061.9,-659.2],[3,-1090.7,-184.4,-1090.2,-179.8,-1102.4,-178.6,-1102.9,-183.2],[4,23.6,1135.1,9.6,1146.8,8.2,1145.2,3.6,1149,-1.4,1143.1,5.5,1137.3,7.9,1140.2,19.6,1130.3],[11.5,-1234.8,1038,-1245,1036.9,-1244.3,1029.4,-1234,1030.5],[3.5,-1304.7,-1339.1,-1297.5,-1339.5,-1297.1,-1333.6,-1304.3,-1333.2],[7,-1104.2,-271,-1103.5,-263.2,-1107.9,-262.8,-1108.7,-270.6],[7.5,1220.1,742.9,1214.1,750.4,1202.9,741.6,1208.9,734.1],[2.5,1184.2,894.6,1187.5,903.8,1152.1,916.1,1148.9,906.9],[3,1390.3,-1237,1391.2,-1234.3,1385.9,-1232.5,1385,-1235.2],[5.5,976.5,1044.1,979.7,1050.8,975.3,1053,972.1,1046.3],[16.5,-1239.5,1124.8,-1259.4,1128.5,-1263.1,1109.1,-1243.1,1105.4],[8,-1086.5,-615.5,-1085.9,-609.6,-1099.3,-608.2,-1099.9,-614],[5,988.8,-910.8,999,-892.5,989,-886.9,985.9,-892.6,989.4,-894.6,982.4,-907.2],[2.5,-1368.3,395.2,-1365.1,395.5,-1365.5,400.5,-1368.7,400.2],[15.5,1237.1,-1048.3,1240.1,-1041.2,1233.2,-1038.4,1230.2,-1045.4],[6.5,-1217.5,-431.9,-1216.3,-421.4,-1226.4,-420.3,-1227.6,-430.8],[14.5,1090.2,1286,1091.2,1299.2,1080,1300.1,1079,1286.8],[13.5,1005.9,1309.1,1006.8,1326,999,1326.4,998.1,1309.5],[17.5,1278.2,1074.2,1250.2,1080.9,1247.5,1069.8,1275.4,1063],[5,-1192.3,-747.5,-1191.4,-742.9,-1199.6,-741.2,-1200.5,-745.8],[3.5,-1140.2,1057,-1131.3,1062.8,-1136.2,1070.3,-1145.2,1064.5],[6.5,1111.8,185.6,1105.5,185.3,1106.2,171.9,1113,172.2,1113.3,167.8,1126,168.5,1125.7,173.9,1133.3,174.3,1132.7,187,1123.4,186.5,1123.1,192.7,1111.5,192.1],[27,879.4,-782.3,871.5,-793.8,882.7,-801.3,890.6,-789.8],[6.5,938.1,1114.2,942.1,1118.8,939.5,1121,935.5,1116.4],[15,1208,992.6,1208.6,996.7,1200.2,997.9,1199.6,993.9],[7,-1287.4,-956.1,-1286.3,-949.4,-1295.8,-947.8,-1296.9,-954.6],[9.5,-1196.5,-514.4,-1195.1,-508.2,-1201.8,-506.7,-1200.2,-500.2,-1206.8,-498.6,-1209.8,-511.3],[9,-1235.7,1269.9,-1246,1278.5,-1258.7,1263.6,-1248.4,1254.9],[3,-1263.7,1042.6,-1262.8,1047.8,-1268.8,1048.8,-1269.7,1043.5],[4.5,1342.7,704.9,1332.3,709.8,1326.8,698.4,1337.2,693.5],[10,-1240.2,-1330.7,-1249.2,-1330.9,-1248.8,-1348.9,-1239.8,-1348.7],[9,1187.3,1292.4,1182.6,1297,1179.4,1293.7,1184.2,1289.2],[9,-1365,-1074.3,-1352.1,-1074.8,-1351.6,-1064.3,-1364.5,-1063.7],[2.5,-1101,1178.3,-1110.8,1198.4,-1113.4,1197.1,-1103.5,1177.1],[9,-1391.7,-346.4,-1390.5,-327,-1403.2,-326.2,-1404.4,-345.6],[13.5,1340.8,1329,1324.4,1330.3,1323.3,1318,1339.8,1316.6],[2.5,120.1,1386.2,124.7,1385.5,125.2,1389.2,120.7,1389.9],[11.5,-1344.4,-1103.5,-1329.3,-1103.1,-1330.1,-1074.6,-1336.2,-1074.7,-1335.9,-1086.7,-1344.9,-1086.9],[2.5,1217.4,270.4,1222.8,270.1,1223,273.1,1217.6,273.3],[12.5,1148.6,1360.6,1137.1,1357.9,1142.2,1336.4,1152.1,1345.1],[2.5,1202.5,82,1209.3,80,1212,89,1205.2,91],[10.5,-1221,1040.5,-1233.6,1038.8,-1232.5,1030.7,-1219.9,1032.5],[9.5,1151.2,1104.3,1148.7,1093.8,1160.5,1091.1,1163,1101.6],[8.5,-1262.1,-1286.1,-1266.8,-1286.6,-1266.3,-1292,-1261.6,-1291.5],[5,-1089.6,-201.2,-1097.3,-200.3,-1097.9,-205.3,-1090.3,-206.2],[10,-1379.2,389.9,-1386.3,392.1,-1388.6,384.6,-1381.4,382.5],[8,-997.2,-531.5,-1014.6,-529.8,-1015.8,-541.5,-998.4,-543.2],[5.5,1352.7,-658.4,1334,-652.6,1329.7,-666.2,1348.3,-672],[2.5,1152.3,44.3,1159.3,43.2,1160,48.2,1153,49.3],[8.5,-1140.5,-283.5,-1139.8,-273.3,-1148.1,-272.7,-1148.9,-282.9],[7,-1330.4,-1276.2,-1323,-1275.8,-1323.1,-1273.1,-1330.5,-1273.5],[5,-1058.2,-426.6,-1051.8,-426.2,-1052.3,-418,-1058.8,-418.4],[9.5,-1111.1,-584.8,-1106.8,-585.1,-1106.2,-577.1,-1110.5,-576.8],[5.5,-1074.7,-478.7,-1075.1,-467.4,-1082.8,-467.6,-1082.5,-478.9],[18,-1107.9,993.3,-1124.2,994.3,-1125.7,971.5,-1109.4,970.5],[3,1351.9,-17.5,1354.3,-9.3,1346.8,-7.1,1344.4,-15.2],[11,-1057.1,-605.6,-1073,-604.5,-1073.9,-617.8,-1058,-618.8],[4,1292.8,189.9,1294.6,200.1,1281.2,202.4,1279.4,192.2],[11,1208.8,-1081.5,1208.2,-1087,1219.5,-1088.2,1220.1,-1082.7],[20,1315.2,969.2,1305.5,970.9,1303.1,957.2,1312.8,955.5],[11,1265.4,1004.5,1257.5,1006,1255,992.3,1262.9,990.9],[2.5,557.4,-1095.5,560.7,-1098.1,568.5,-1088,565.2,-1085.5],[9.5,1309,-920.6,1311.5,-916,1299,-909.2,1296.4,-913.9],[6.5,-1143.8,-666.8,-1143.5,-664.4,-1150.1,-663.6,-1150.4,-666],[3,73.3,1387.1,75.6,1397.4,68,1399.1,65.7,1388.8],[2.5,-1048.7,1117.3,-1047.2,1101.3,-1033.9,1102.6,-1035.5,1118.5],[2.5,1341.9,663.4,1348.8,668.1,1346.2,672,1339.2,667.3],[2.5,-1306.3,355.1,-1302.3,355.4,-1302.6,360.2,-1306.6,360],[33,1137,-935,1159.5,-947.8,1164.5,-939.2,1162,-937.7,1165.6,-931.5,1168.2,-933,1172.2,-926.1,1180.4,-930.9,1182.1,-928,1187.8,-931.3,1186.4,-933.6,1194.4,-938.2,1206.6,-917.2,1198.6,-912.6,1197.5,-914.5,1193,-911.9,1195,-908.4,1196.6,-909.3,1199.8,-903.6,1208.5,-908.6,1214.2,-898.7,1205,-893.5,1203.1,-896.8,1197.8,-893.8,1199.7,-890.4,1190.6,-885.2,1177.8,-907.4,1187.5,-913,1184.2,-918.7,1178.6,-915.5,1173.3,-924.6,1164.3,-919.5,1161.9,-923.6,1154.9,-919.6,1160.5,-910,1137.7,-897,1132,-906.9,1135.5,-908.9,1132.2,-914.6,1128.5,-912.5,1123.3,-921.4,1133.5,-927.2,1136.6,-921.8,1142.6,-925.3],[9,922.1,1164.9,915.6,1159.9,922.5,1151.1,929,1156.1],[2.5,1095.8,-398.7,1097.8,-395.5,1092.3,-392.1,1090.3,-395.3],[4.5,175.8,1335.8,185.9,1335.7,186,1343.6,175.8,1343.7],[2.5,1194.2,-372.6,1205.4,-375.5,1207.7,-366.7,1202.2,-365.3,1201.6,-367.7,1195.9,-366.2],[7,218.4,1231.2,219.7,1236.9,214.1,1238.1,212.9,1232.3],[4.5,-1348.1,91,-1364.5,78.8,-1362.8,72.7,-1344.4,77.7],[11.5,1168.8,1348.1,1157.6,1343.8,1162.3,1331.8,1173.4,1336],[2.5,-116.2,1230.9,-126.4,1231.2,-126.7,1220.7,-116.4,1220.5],[2.5,-1004,619.2,-999.5,618.7,-998.3,629.2,-1002.9,629.7],[13,1343.7,-919.6,1346.4,-910.7,1333.1,-906.6,1330.5,-915.5],[4,1222,272.1,1227.7,271.6,1227.9,273.8,1222.2,274.3],[23,-1356.2,-121,-1393.3,-116.7,-1401.5,-167.3,-1365.7,-174.2],[5.5,-1189.4,-375.1,-1189.9,-368.7,-1195.9,-369.2,-1195.3,-375.6],[2.5,-961.2,-314.8,-957.3,-314.4,-958,-307,-961.9,-307.4],[2.5,-1306.4,1249,-1300.4,1247.8,-1299.6,1252.2,-1305.5,1253.4],[10.5,1226.2,1307.2,1230.7,1307,1230.8,1310.3,1234.8,1310.1,1234.7,1308.5,1236.6,1308.5,1236.8,1314.9,1231.1,1315.1,1231.5,1323.6,1227,1323.8],[6.5,-967.6,889.8,-965.5,894.2,-970.2,896.3,-972.3,891.9],[6,-1238.3,-1286.8,-1228.6,-1287.3,-1228.2,-1279.7,-1237.9,-1279.2],[7,263.7,1389.1,269,1388.1,270.6,1396.2,265.3,1397.2],[6,-1236.6,-437.5,-1235.2,-431.3,-1242,-429.8,-1243.4,-435.9],[2.5,-1001,599.3,-1000.2,607.2,-1006.1,607.8,-1006.9,599.9],[11,1229.8,-1057.3,1230.9,-1051.9,1218.8,-1049.5,1217.7,-1055],[9,-1121.4,-449.8,-1117.6,-449.9,-1117.4,-445.6,-1121.2,-445.5],[2.5,-140.4,1363.2,-138.9,1365.9,-156.4,1376.1,-158,1373.5],[6.5,1394.5,827.1,1382.2,833.4,1374.9,819.4,1387.3,813.1],[8.5,-1248.8,-683,-1258.1,-681.6,-1259.4,-690.3,-1250.2,-691.7],[2.5,-1077.9,1115.9,-1083.6,1136.2,-1086.3,1135.4,-1080.6,1115.1],[14,-1333.1,578.6,-1327.8,590.3,-1341.2,596.3,-1346.4,584.5],[2.5,-897.6,940.3,-893.4,939.9,-892.4,950.9,-896.6,951.3],[6,-1002.3,-700.8,-999.3,-679.3,-1005.6,-678.4,-1008.6,-699.9],[6.5,-1252.2,-1304.7,-1255.8,-1304.2,-1256.4,-1309.1,-1252.8,-1309.6],[3,-1284.3,621.4,-1282.6,625.9,-1292.2,629.5,-1293.9,625],[5,-1170.4,-306.4,-1167.4,-307.1,-1165.9,-301,-1168.9,-300.3],[15.5,-1033.4,-1287,-1052.3,-1277.5,-1056.9,-1286.6,-1038,-1296.1],[15.5,1311.9,1189.7,1294.9,1189.9,1294.9,1185,1311.9,1184.8],[13.5,1096.6,-978.3,1092.4,-976.2,1081.3,-998.3,1085.5,-1000.3],[6,1343.2,-1282.3,1344.7,-1277.5,1340,-1276,1338.5,-1280.9],[8.5,1183.7,1067.5,1174.3,1069.6,1171.8,1058.5,1181.2,1056.4],[16,-1259.1,-835.1,-1257.2,-826.5,-1264.4,-824.9,-1266.3,-833.5],[2.5,-5.4,1146.8,.7,1154.1,-4.2,1158.3,-6,1156.1,-8.2,1158,-12.6,1152.8],[13.5,1311.8,1227.6,1296.5,1228.2,1296.2,1222,1311.6,1221.4],[2.5,64.7,1083.6,63.9,1076.8,67.6,1076.4,68.4,1083.2],[11,-1056.6,-551.8,-1055.9,-539.3,-1064.6,-538.8,-1065.4,-551.3],[3,1399.9,-993.2,1378.2,-988.4,1375.5,-1000.1,1397.2,-1005],[5.5,-1389,-1274.9,-1377.5,-1274.3,-1378,-1264.3,-1389.6,-1264.9],[7.5,1226.7,916.9,1229.8,926.8,1219.5,929.9,1216.5,920],[8,1041.1,-856.1,1058.5,-827.1,1048.9,-821.4,1031.6,-850.4],[6,-1324.7,544.9,-1319.7,556.2,-1330.9,561.2,-1335.9,549.9],[12.5,-1258.1,-540.7,-1256.9,-535.6,-1267.4,-533.1,-1268.6,-538.2],[3,996.1,-630.6,998.6,-624.4,994,-622.5,991.4,-628.7],[4.75,-1060.7,712.5,-1064.7,712.3,-1064.5,707.1,-1060.5,707.3],[7,1140.8,-1050.2,1129.7,-1045.2,1127,-1051.1,1138.1,-1056.1],[7,-1059.1,-412.6,-1059.4,-408,-1067.9,-408.6,-1067.6,-413.2],[11.5,-1116.3,-541.3,-1112.3,-542,-1111.2,-536.3,-1115.3,-535.6],[3,-1230.6,-368.1,-1222.9,-368.9,-1222.2,-361.7,-1229.9,-361],[3,1037.5,-492.5,1040,-493.2,1041.2,-489.1,1038.7,-488.4],[5,1089.8,-417.5,1080.5,-432.3,1086.8,-436.2,1096.2,-421.4],[12,-1259.6,-682,-1268.3,-679.8,-1270,-686.3,-1261.3,-688.5],[6.5,1337,-695.1,1325.2,-692.1,1322.9,-701,1334.7,-704.1],[8.5,-1111,-659.3,-1108.6,-659.6,-1107.8,-653.4,-1110.2,-653],[12.5,-1321.5,-1250.8,-1316.7,-1250.6,-1317,-1245.1,-1321.8,-1245.3],[9,-1263.2,-965.6,-1273.1,-964.1,-1275,-976,-1265.1,-977.5],[9,-1172.7,-1378.5,-1167.2,-1378.9,-1167,-1375.1,-1172.4,-1374.8],[11,1292.2,1002,1293.9,1014.5,1284.1,1015.9,1282.4,1003.4],[13,-1356.1,507.1,-1392.8,524.4,-1400.1,509.2,-1363.4,491.9],[2.5,1344.8,542.8,1348,543.1,1347.4,549.1,1344.1,548.8],[12,1131.4,1327.3,1119.8,1323.1,1121.9,1317.4,1133.5,1321.6],[14.5,1128.3,1247.4,1132.1,1257.1,1123.9,1260.3,1120.1,1250.7],[8.5,-1141.1,-442.7,-1136,-442.4,-1136.5,-433,-1141.6,-433.3],[28.5,1320.7,243.9,1345.7,299,1319.7,310.7,1308.6,252.7],[2.5,465,-1323.3,459.6,-1322,458.8,-1325.2,464.2,-1326.5],[3.5,731.4,-944.4,739,-937.1,733.6,-931.5,726,-938.8],[2.5,1348.1,328.2,1344.5,328.5,1344,320.9,1347.7,320.6],[8,1280.3,-239.8,1283,-228.7,1277.3,-227.3,1274.5,-238.3],[3.5,984.3,-625.4,977.5,-622,976.5,-624.2,987.5,-629.8,992.1,-620.8,987.8,-618.6],[5.5,1051.2,1079.8,1046.3,1084.5,1043.1,1081.1,1048,1076.5],[7.5,-1278,-829.2,-1291.3,-824.9,-1292.9,-829.8,-1279.7,-834.2],[2.5,997,-723.5,999.8,-718.9,991.8,-714.1,989,-718.7],[10,1354.8,-220.1,1340.2,-212.8,1334.6,-223.7,1349.2,-231.1],[4,-1072.1,713.8,-1075.2,706.6,-1071.2,705,-1068.2,712.1],[2.5,910.2,-726.1,926,-700.9,917.7,-695.8,901.9,-721],[2.5,723.8,-930.5,725.9,-928.2,721.3,-924,719.2,-926.3],[8,-1213.4,-517.2,-1226.4,-513.3,-1228.2,-519.1,-1215.2,-523.1],[7,1191.3,1307.1,1189.1,1304.6,1193.8,1300.4,1196.1,1302.9],[2.5,-685,-1320,-684.5,-1324.6,-679.7,-1324.1,-680.2,-1319.5],[7.5,1249.1,1259.9,1249.3,1268.5,1241.2,1268.7,1241,1260.1],[12.5,1140.6,1308.6,1128.8,1303.4,1138.9,1281,1148.6,1290.4],[9,-1139.8,-261.4,-1146.5,-260.8,-1147.4,-271.1,-1140.7,-271.7],[2.5,714.6,-1194.6,722.3,-1182.9,716.8,-1179.2,709.1,-1191],[5,1315.3,-1262.4,1310.3,-1261.3,1309.5,-1265.4,1314.5,-1266.4],[6.5,966.7,1084.6,956.7,1095.8,951.9,1091.5,962,1080.3],[2.5,1111.7,-548.7,1115.5,-549.1,1115.9,-545.2,1112.1,-544.8],[2.5,1013.1,-669.6,1003.4,-666.8,1001.6,-673.1,1011.3,-675.9],[10,-1257.9,-610.8,-1251.2,-613,-1245.8,-592.3,-1253.4,-591.5],[11,1240.5,1229.9,1240.5,1237.2,1231.1,1237.3,1231.1,1229.9],[5,1245.6,1210.6,1242.4,1210.8,1241.9,1201.4,1245,1201.2],[17.5,1317.1,983.4,1307.1,985.1,1304.8,971.8,1314.8,970.1],[9.5,-1136.1,934.8,-1150.6,939.8,-1153.7,930.7,-1139.3,925.8],[10,-1050,-552.1,-1049.6,-540.1,-1053.9,-539.9,-1054.4,-552],[12,-961.4,1397.2,-962.9,1400.2,-969.7,1396.8,-968.2,1393.8],[15,1336.6,1305,1322.8,1305.6,1322.5,1298,1336.2,1297.3],[17.5,1333.5,1045.2,1337.5,1069.7,1326.7,1071.4,1322.7,1046.9],[8.5,-1154.5,-1312.8,-1152.5,-1312.7,-1152.3,-1315.6,-1135.7,-1314.9,-1136.2,-1303.6,-1152.8,-1304.2,-1152.7,-1307.8,-1154.7,-1307.9],[7.5,1309,-936,1313.7,-927.8,1309.2,-925.2,1304.5,-933.5],[3.5,1139.7,1109.5,1143.6,1115.8,1139.5,1118.3,1135.6,1112.1],[2.5,-1314.4,-487.5,-1309.6,-488.4,-1309.1,-485.4,-1313.9,-484.5],[3,841.4,-748.8,831.3,-759.9,850.9,-777.5,861,-766.4],[5.5,-1230.5,-876.2,-1227.3,-866.3,-1235.8,-863.7,-1238.9,-873.5],[13,1312.8,1212.9,1295.7,1213.7,1295.5,1209.4,1312.6,1208.7],[3.5,-1080.8,-367.2,-1067.6,-366.3,-1067.9,-361,-1081.2,-361.9],[9.5,1391.5,-1386.8,1369.4,-1380.5,1367.6,-1386.8,1389.7,-1393],[13.5,1312.9,1232.8,1296.5,1233.5,1296.3,1229.3,1312.7,1228.5],[13.5,1289.9,986.9,1292,1000.9,1281.3,1002.5,1279.2,988.5],[5.5,1061.4,1015.3,1049.1,1023.9,1044.6,1017.6,1057,1009],[6,-1189.8,-743.4,-1189,-739,-1198.7,-737.2,-1199.5,-741.5],[7,-1018.9,-579.8,-1019.2,-586.3,-1007.4,-586.9,-1007.1,-580.4],[3,-118.1,1368.8,-114.1,1376.8,-126.1,1382.8,-130.1,1374.8],[7,1228,-1103.7,1230.3,-1104.2,1231.6,-1097.9,1229.4,-1097.4],[7.5,1211.8,76.2,1208.2,64.8,1219.8,61.3,1223.3,72.6],[4,1241.1,184.2,1242.5,190.9,1236.6,192.1,1235.3,185.4],[7,-1145.6,-381.8,-1138.7,-382.5,-1137.8,-373.5,-1144.8,-372.8],[8,-1036.2,-588,-1029.3,-588.1,-1029.2,-581.8,-1036.1,-581.7],[6,1353.2,-846.2,1335.6,-842.2,1332.8,-853.9,1350.4,-857.9],[2.5,-1307.6,-492.8,-1307.8,-489.8,-1312.8,-488.8,-1312.5,-493.1],[14.5,-1376.3,614.7,-1371.8,627.9,-1380.7,630.9,-1385.2,617.7],[7.75,1155.6,1376.6,1164,1377.6,1163.5,1381.7,1155.1,1380.7],[2.5,945.7,-693,948.8,-687.8,940.3,-682.8,937.2,-688],[6,-1372,-1081.7,-1372.3,-1091.5,-1358,-1091.9,-1357.7,-1082.2],[13,-1188.6,-850.7,-1187,-841.2,-1193.6,-840.1,-1195.2,-849.5],[5.5,1380.2,769.1,1371.8,770.4,1369.6,756.1,1378,754.8],[2.5,385.5,-1342.4,396.9,-1350,415.9,-1321.8,404.4,-1314.2],[2.5,127.8,1241.7,131.4,1250.1,111.1,1258.5,107.6,1250.1],[7.5,-1159.9,-675.9,-1157.9,-666.4,-1169.8,-663.8,-1171.9,-673.4],[6.5,-1300,595.4,-1299.2,599.2,-1306.1,600.6,-1306.9,596.9],[13.5,1336.9,1202.9,1321.2,1203.8,1321.2,1197.3,1337.2,1196.5],[8.5,-1037.7,-625.4,-1050.4,-623.6,-1051.4,-630.4,-1038.7,-632.2],[2.5,1324.5,-342.3,1333.6,-338.6,1331.6,-333.5,1322.4,-337.2],[2.5,-1173.6,-939.4,-1170.2,-940.2,-1168.3,-931.8,-1171.7,-931],[2.5,1244.7,-307.9,1238.3,-295.3,1235.3,-296.8,1241.6,-309.4],[3.5,-996.7,-1384.2,-993.3,-1371.4,-1002.9,-1368.8,-1006.4,-1381.6],[10,697.3,-1014.5,719.3,-982.2,696.1,-966.5,674.2,-998.9],[12,1178.9,1128.8,1178.2,1154.9,1163.5,1154.5,1164.2,1128.4],[13,-1290.3,-811.5,-1304.9,-807.6,-1307,-815.4,-1292.4,-819.3],[2.5,-421.2,-1247.9,-419.6,-1244.1,-428.1,-1240.3,-429.8,-1244.2],[2.5,1088.1,-417.8,1086.4,-416.8,1084.5,-420.1,1082.8,-421.1,1080.8,-420.4,1080.2,-421,1083.8,-425.1],[9,1238.1,1185.1,1242.2,1187.3,1240.5,1190.5,1236.4,1188.3],[8.5,-1315.4,-1315.3,-1310.8,-1314.7,-1311.4,-1310.1,-1316,-1310.8],[10,-1125.3,1061.6,-1105.9,1068.7,-1109.5,1078.4,-1129,1071.2],[8.5,-1066.5,-580,-1057.8,-580.5,-1057.4,-573.4,-1066,-572.9],[10,-1166.1,-1390.5,-1174.6,-1390.5,-1174.5,-1399.9,-1166.1,-1399.9],[4.5,-1308,-1236,-1300.5,-1236.5,-1300.2,-1231.4,-1307.7,-1230.9],[3.75,1158.1,1272.7,1151.1,1277.9,1147.3,1272.9,1154.3,1267.7],[8.5,-1340.4,-854.6,-1339,-848.4,-1348.5,-846.2,-1349.9,-852.5],[2.5,1397.2,-639.8,1391.7,-630.1,1377,-638.3,1382.5,-648],[8,1018,-941.3,1021.2,-937.5,1008.3,-926.3,1005,-930.1],[6.5,-919.2,1329,-917.2,1329.6,-918,1332.2,-915.6,1332.9,-917.1,1338,-921.5,1336.8],[5.5,1009.2,-914.4,1016.1,-902.5,1007.2,-897.3,1000.3,-909.2],[2.5,953.9,-711.9,956.9,-706.9,947.9,-701.6,944.9,-706.6],[9.5,1002.8,1292,1004.6,1307.3,997.6,1308.2,995.8,1292.9],[5,1295.6,-1262.4,1301.7,-1264.5,1304,-1257.5,1313.4,-1260.7,1316.1,-1252.5,1300.7,-1247.3],[9.5,1248,-1020,1233.4,-1012.2,1231.8,-1015.3,1246.3,-1023.1],[3,263.5,1294.5,247.4,1297.2,246,1289.1,262.1,1286.4],[4,-1055.5,-313.5,-1062.9,-315.7,-1060.5,-323.6,-1053.1,-321.4],[10,-1392,410.4,-1400.5,412.5,-1403.6,400.1,-1395.1,398],[8,-1190.4,-1288.4,-1184.7,-1288.3,-1184.9,-1276.5,-1190.7,-1276.6],[13.5,-1118.4,-615.7,-1117.8,-603.1,-1127.5,-602.6,-1128.1,-615.2],[16.5,1195.4,757.9,1188.5,755,1190.6,750.2,1197.5,753.2],[2.5,972,-718.8,975.1,-713.6,971.1,-711.1,967.9,-716.3],[8.5,1330.6,-881.9,1318,-875.2,1314.9,-880.9,1327.5,-887.6],[4,999,990.8,1001.8,997.7,996.2,1e3,993.3,993.1],[2.5,1370,215.6,1378.5,234.1,1372.1,237,1363.6,218.6],[7.5,-1016.7,657.6,-1017.8,678.3,-1039.6,677.1,-1038.6,656.5],[8,1389.3,-1222.5,1390.9,-1217.7,1385.8,-1216,1384.2,-1220.8],[25.5,-942.5,-1337.7,-943.5,-1341.5,-949.3,-1339.8,-962.5,-1386,-902.4,-1402.9,-876.6,-1312.8,-882.5,-1311.1,-881.7,-1308.3,-930.4,-1294.5,-939.4,-1326.1,-947.5,-1323.8,-950.8,-1335.3],[2.5,1003.6,-1100.6,1007.6,-1100,1006.9,-1095.2,1002.9,-1095.8],[2.5,-1064.6,970.9,-1063.7,977.3,-1068,977.9,-1068.9,971.5],[19,1191.9,1204.3,1147.8,1249.1,1123,1220.5,1118,1185.7,1151.2,1169.3],[7,-1236.8,-775.8,-1252.1,-771.9,-1253.3,-776.3,-1237.9,-780.3],[6,1227.2,-1245.4,1232.8,-1247.2,1234.5,-1242,1228.9,-1240.2],[7.5,-1041.1,703.4,-1039.6,677.1,-1021,678.1,-1022.5,704.4],[4.5,-1173.4,-242.8,-1191.1,-242.7,-1191.2,-255.7,-1173.5,-255.8],[2.5,1394.8,614.1,1398.8,614.2,1398.7,618.4,1394.7,618.3],[5.5,-1052.7,-349.8,-1053.3,-341,-1058,-341.3,-1057.4,-350.1],[8.5,-1173.6,-771.8,-1172.7,-766.8,-1179.7,-765.6,-1180.5,-770.6],[3,-1010.4,608.2,-1006.1,607.8,-1005.8,611,-1010.1,611.4],[5,973.1,1036.9,977.4,1034.8,981,1042.3,986.3,1039.8,989,1045.4,979.4,1050],[11.5,-1046.6,-678.7,-1044.8,-665.1,-1058.2,-663.4,-1060,-677],[4,-81.3,1360.5,-78.5,1362.3,-80.3,1365.1,-83.1,1363.3],[7,1396.7,-768.4,1386.3,-765.4,1383.3,-782.6,1393,-785.3],[7,1105.8,954.7,1109.9,967.2,1086.5,975,1091.6,990.2,1080.5,993.8,1071.3,966.1],[24.5,1193.6,-308.8,1184.5,-309.9,1181.1,-317.4,1205.5,-328.2,1207.4,-326.4,1211.5,-312.5,1209.6,-310.2,1205.8,-309.1,1193.8,-310.6],[13,1338.9,1296.1,1322.5,1296.9,1322.2,1291.8,1338.7,1291],[2.5,1006.5,1157.8,1000.5,1153.2,1009.1,1144.3,1004.6,1135.7,1013.5,1127,1026.8,1144.5],[2.5,-1373.3,368.6,-1380.1,369.4,-1381.4,358.9,-1374.5,358.1],[2.5,1336.8,-274.2,1340.1,-270.9,1337.7,-268.5,1334.4,-271.9],[8.5,-1177.4,-621.8,-1170.1,-622.6,-1169.6,-617.8,-1176.9,-617],[2.5,1254.7,935.6,1254.6,932,1262.5,931.6,1262.7,935.3],[15,1299.7,970.9,1304.4,998.9,1293.8,1000.6,1289.1,972.6],[5,258.1,1241.8,259.1,1251.8,243.6,1253.3,242.6,1243.3],[9.5,1275.6,1003.4,1278,1016.5,1268.8,1018.1,1266.5,1005],[15,-966.5,1353.7,-961,1355.3,-963.9,1365.4,-969.5,1363.8],[13,-1186.9,-764,-1185.2,-755.1,-1196,-753.1,-1197.6,-762],[8,-1114.1,-284.5,-1126.7,-283.7,-1127.2,-291.4,-1118.6,-291.9,-1118.4,-289.2,-1114.4,-289.4],[10.25,1050.9,1331.3,1051.9,1343.8,1046.7,1344.2,1045.7,1331.7],[2.5,-1310.5,1338.5,-1306.7,1356.5,-1316.1,1358.5,-1320,1340.5],[2.5,678.5,-1109.4,681.1,-1105.8,676.6,-1102.7,674.1,-1106.3],[12,-1179.8,-674.6,-1187.3,-673.2,-1189.5,-685.2,-1182.1,-686.6],[9,1000.1,-906.4,993.5,-902.9,986.1,-916.7,992.7,-920.2],[8.5,1413.8,-1048.1,1414.3,-1046.9,1408.7,-1044.6,1408.1,-1046.3,1401.2,-1043.5,1401.8,-1041.9,1381.9,-1033.8,1364.6,-1075.9,1377.6,-1081.2,1379.2,-1077.3,1390.8,-1082.1,1389.8,-1084.7,1401.2,-1089.3,1404.4,-1081.5,1407.6,-1082.8,1420.7,-1050.9],[15.5,1303.7,999.7,1305.6,1013.2,1295.4,1014.6,1293.5,1001.1],[2.5,1032.3,-600,1034.2,-596.5,1030.4,-594.4,1028.5,-598],[13,-1252.6,-506.6,-1250.6,-498,-1257.4,-496.4,-1259.4,-505],[8.5,1372.2,-765.4,1362.1,-763.5,1359.4,-777.7,1369.5,-779.6],[6,-1082.6,-543.3,-1079.6,-531.9,-1087.8,-529.7,-1090.9,-541.1],[8,-1071.9,-342.3,-1065.2,-341.8,-1065.8,-333.6,-1072.5,-334.1],[4,1348,740.7,1350.8,746.1,1342.5,750.4,1339.7,744.9],[14.5,1105.4,1359.4,1099.8,1359.7,1099.1,1345.2,1108.4,1345.3],[3,-1332,1038.8,-1329.2,1041.8,-1349.7,1060.8,-1352.5,1057.8],[10,-1015.9,-570.9,-1008.3,-570.9,-1008.4,-566.4,-1015.9,-566.5],[2.5,-1267.2,-931.8,-1264.9,-919.4,-1274.7,-917.7,-1276.9,-930],[7.5,-1088.2,-260.3,-1096.4,-259.7,-1096.7,-263.7,-1088.5,-264.2],[11,-1227.3,1221.7,-1244.5,1224,-1247.2,1204.3,-1229.9,1202],[3.5,1218.5,-953.4,1222.4,-946.1,1209.6,-939.4,1205.7,-946.7],[16.5,1297,955.5,1299.4,969.7,1288.4,971.6,1285.9,957.4],[6.5,-1174.2,-257.1,-1191.5,-256.6,-1191.7,-263.5,-1174.5,-264],[12,1204.2,-974.5,1191.9,-967.1,1188.3,-972.9,1200.7,-980.4],[15.5,1262.2,944.2,1255.9,945,1254.9,937.1,1261.2,936.3],[16,1386.3,980.1,1388,991.5,1367.8,994.6,1366.3,985,1382.4,982.5,1382.1,980.7],[2.5,1163.3,256.9,1157.9,257,1157.7,250.8,1163.1,250.6],[4.5,1251.7,229.4,1253.4,236.2,1247.9,237.7,1248.9,241.6,1236.6,244.8,1233.8,234.1],[6.5,-1119.7,-1368.5,-1118.9,-1361,-1123.6,-1360.5,-1124.5,-1367.9],[2.5,-1359.2,68.3,-1353.3,69.6,-1354.2,73.6,-1360,72.3],[3,1352.9,746.5,1354.4,751,1350.4,752.3,1349,747.8],[4,836.4,1176.9,849.2,1186,838,1201.6,825.3,1192.4],[9,-1215.5,-672.2,-1210.3,-651.4,-1217.3,-649.6,-1222.5,-670.5],[16,-1012.4,-682.6,-1025,-681.2,-1025.8,-688.6,-1013.2,-690.1],[2.5,1052.9,-497.1,1047.6,-493.8,1045.4,-497.3,1050.7,-500.6],[2.5,947.5,-760.4,943.1,-757.8,932.7,-775.6,937.2,-778.2],[29.5,-1052.9,1394.4,-1048.1,1393.9,-1047.4,1402.2,-1052.2,1402.7],[3.5,-1051.3,-1396.1,-1048.4,-1396,-1048.6,-1391.4,-1051.5,-1391.6],[2.5,1074,-319.2,1076.7,-317.4,1073.1,-312.3,1070.5,-314.1],[2.5,1275.3,-1095.1,1279.5,-1096.1,1280.6,-1091.6,1276.3,-1090.7],[9,11.8,1268.9,15.2,1274.9,7.1,1279.6,3.6,1273.6],[12,-1161.3,1171.7,-1143.7,1181.6,-1149.3,1191.4,-1166.9,1181.5],[5,1376.1,-1360.1,1379.1,-1360.6,1379.6,-1357,1376.7,-1356.6],[5,-998.8,-203.4,-1011.5,-209.8,-1005.6,-221.4,-992.8,-215.1],[4.5,1177,-1092,1181.5,-1086.3,1172.7,-1079.3,1168.2,-1085],[5,924,-723.9,936.3,-705.2,929.5,-700.7,917.1,-719.4],[3,-1265.3,-1333.8,-1259,-1333.5,-1259.1,-1331,-1263,-1331.2,-1263.1,-1328.8,-1265.5,-1329],[27,781.8,1402.8,776.9,1398.5,798.5,1374.2,814.7,1392.8,804.1,1402.8,800,1399.2,795,1405.6,790.5,1401.6,787.4,1405.5,782.8,1401.5],[7.5,302.4,1382.1,303.9,1390.3,298.6,1391.2,297.1,1383],[5.5,-1244.9,-1326.6,-1240.9,-1326.7,-1240.6,-1317.7,-1244.7,-1317.6],[4.5,163.2,1308.6,168.2,1311,162.6,1322.5,158.9,1320.8,161.4,1315.8,159.5,1314.9,158.4,1317,155.4,1315.5,154,1318.4,150.1,1316.5,151.1,1314.6,148.2,1313.2,147.3,1315.2,144.3,1313.7,144.9,1312.5,138.1,1308.3,141.4,1301.5,147.9,1304.7,149.2,1301.9,150.7,1302.6,149.9,1304.2,162.4,1310.2],[5,1340,-647.4,1358.3,-595,1350.9,-592.5,1332.6,-644.8],[14,1334.9,1168.1,1320.2,1169.6,1319,1157.4,1333.7,1156],[10.5,1132.2,1016,1139,1015.7,1139.3,1021.6,1132.5,1021.9],[6,-1294.3,-684.8,-1303.6,-681.8,-1305.7,-688.3,-1300.5,-690,-1299.9,-688.2,-1295.8,-689.5],[15.5,-1054.8,1336.5,-1046.8,1335.8,-1045.4,1352.2,-1053.4,1352.9],[2.5,-838,1095.7,-835.3,1095.8,-836.2,1112.2,-838.8,1112],[4.5,1136.2,171.8,1142.2,170.1,1144,176.3,1137.9,178],[13.5,1094.7,1361.9,1093.2,1365.9,1088.4,1364.2,1089.9,1360.2],[2.5,1218.5,-309.4,1223.1,-307.1,1220.3,-301.5,1215.7,-303.7],[12,-1343.8,-1127.3,-1328.7,-1126.9,-1329,-1113.4,-1344.1,-1113.8],[10,1299,-1284.4,1301.9,-1275.6,1297.2,-1274.1,1294.3,-1282.8],[5,1325.4,-888.7,1314,-882.2,1310,-889.2,1321.4,-895.6],[14,-1260.2,1267,-1247.6,1282.3,-1255.3,1288.5,-1267.9,1273.2],[8,-1248.5,-727.6,-1265.4,-723.7,-1267.6,-733,-1250.6,-736.9],[2.5,-719.5,-1392.7,-719.2,-1358,-738,-1357.8,-738.4,-1392.5],[2.5,1347.1,921.6,1308.3,932.1,1305.7,922.8,1344.5,912.3],[7.5,1178.3,931.8,1183.7,930.1,1186.7,940,1181.4,941.6],[13,985.7,1307.4,961,1309,960.1,1295.9,984.9,1294.4],[6.5,-1258.4,-1302.7,-1261.8,-1302.9,-1261.7,-1305.3,-1258.3,-1305.2],[11.5,1389.3,1143.4,1373.9,1144.5,1372.3,1123.3,1387.8,1122.2],[9.5,1267.4,-989.6,1272.5,-980.5,1268.1,-978,1263,-987.1],[16.5,1280.4,-1042.7,1277.6,-1051.3,1304,-1059.7,1307.1,-1050.1,1297.8,-1047.2,1300.8,-1037.8,1291.9,-1034.9,1288.5,-1045.3],[15.5,1030.3,1168.3,1000.5,1201.7,985.2,1188.5,1019.1,1158.2],[12.5,1406.7,1009.9,1387.9,1013.7,1385.1,1000.5,1404,996.6],[2.5,-1256.7,-1358.2,-1262.2,-1358.4,-1261.9,-1366.1,-1249.8,-1365.7,-1250,-1360,-1256.7,-1360.2],[17,994.6,1224,983.4,1236.8,962.5,1218.9,973.7,1206.1],[3.5,1020.6,-595.3,1013.9,-591.5,1007.5,-602.5,1014.3,-606.3],[5.5,-1298.7,-1271.9,-1292.5,-1272.3,-1292.3,-1269.2,-1298.5,-1268.8],[4.5,1130.4,1067.3,1125,1067.5,1124.8,1061.3,1130.2,1061.1],[8,-1262.8,-1276.9,-1269.6,-1276.9,-1269.5,-1280.6,-1262.8,-1280.5],[11,-1120.8,-1326.1,-1135,-1326,-1135,-1333,-1120.9,-1333.1],[10.5,1184,1288.1,1179.3,1292.2,1174.3,1286.7,1179,1282.5],[11,-1306.4,-404.5,-1306.6,-401.8,-1318.1,-400.2,-1317.7,-405.4],[11,1337.6,1265.1,1322,1266,1321.3,1254.2,1336.9,1253.3],[8,-1004,-640.8,-1007,-640.6,-1007.3,-648.2,-995.3,-648.8,-994.9,-637.9,-1003.8,-637.5],[2.5,-43.4,1147.7,-37.4,1154.7,-42.2,1158.7,-46.7,1153.5,-44.9,1152,-46.5,1150.2],[13,-1071.9,-679,-1071.3,-670.4,-1077.9,-670,-1078.4,-678.6],[17.5,-1160,-1268.3,-1167.7,-1268.4,-1167.6,-1276.9,-1159.9,-1276.8],[2.5,-1319.2,-1199.2,-1304.3,-1199.5,-1304.1,-1189.2,-1316.4,-1189,-1316.5,-1193.7,-1319.1,-1193.6],[12,-1339.3,-1255.7,-1338.8,-1247.6,-1348.6,-1247,-1349.1,-1255.1,-1346.2,-1255.3,-1346,-1252.5,-1343,-1252.7,-1343.2,-1255.5],[6.5,-1120.9,-1370.8,-1121,-1367.9,-1129.5,-1368.1,-1129.4,-1371.1],[11,-1288.1,-879.6,-1304,-876,-1307.2,-890,-1291.3,-893.6],[7.5,1274.2,984.2,1275.9,993.8,1267.9,995.2,1266.2,985.5],[5.5,1319.2,-840.6,1318.1,-848.5,1324,-849.3,1325,-841.4],[6.5,1313.8,-1261.4,1317.8,-1262.3,1319,-1257.6,1315,-1256.6],[3,1387.5,653.8,1387.8,657.1,1380.4,657.6,1380.1,654.3],[10.5,1098.2,1213.8,1082.2,1225.3,1077.8,1219.2,1093.2,1207.6],[10.5,1263.7,1167.3,1250.5,1180,1247,1176.5,1260.1,1163.7],[4.5,141.6,768.1,153.4,767.7,153.5,773.1,141.8,773.5],[4.5,1294.6,64.9,1297,71.9,1289.8,74.3,1287.4,67.3],[8.5,1392.5,463.3,1355.2,470.7,1352.7,458.2,1390.1,450.9],[6.5,1253.7,1229.8,1253.8,1237.1,1244.3,1237.1,1244.3,1229.9],[7,1223.6,1043,1221.6,1037,1233.6,1033.2,1235.6,1039.3],[2.5,-1296.6,-430.9,-1296,-424,-1302.6,-423.5,-1303.1,-430.4],[16.5,-1329,628,-1325,636.9,-1333,640.4,-1337,631.5],[7.5,954.7,1071.6,958.7,1075.1,950.5,1084.6,946.5,1081.1],[5.5,-1153,-829.8,-1164.4,-828.6,-1165.1,-834.5,-1153.7,-835.8],[15,-1254.7,-815.4,-1252.6,-806.2,-1259.9,-804.6,-1262,-813.8],[9,1032.9,1376,1033,1390,1021.4,1390.1,1021.3,1376.1],[7,-940.1,1384.9,-933,1387.9,-934.4,1391.2,-941.5,1388.2],[15,1312.9,1075.5,1299.7,1078.4,1295.5,1059.1,1308.6,1056.2],[3,1373.8,872.2,1375.9,878.5,1359.6,883.7,1357.6,877.4],[9,312.3,1363.1,315.7,1380.8,303,1383.3,299.5,1365.6],[2.5,-1027.3,1132.9,-1024.2,1120.7,-1017.5,1122.4,-1020.6,1134.6],[6,238.6,1222.4,245.6,1221.9,246.2,1230.1,239.2,1230.6],[2.5,816.8,-805.2,824.3,-794.6,820.1,-791.7,812.6,-802.3],[12,1347.1,1057.6,1336.5,1059.2,1332.2,1030.5,1342.7,1029],[2.5,1205.5,-650.1,1201.5,-649.6,1200.7,-655.7,1204.7,-656.2],[8.5,-974.3,-370.9,-980.7,-371.4,-978.9,-400,-958.1,-398.7,-959.9,-370.1,-967.7,-370.5,-967.9,-367.5,-974.5,-367.9],[7,-1250.7,1057.8,-1272.4,1061.6,-1274.5,1049.9,-1252.8,1046.1],[12,967.6,1337,968,1352.6,956,1352.8,955.6,1337.3],[7,1334.5,-882.1,1338.4,-875.4,1323.4,-866.8,1319.5,-873.5],[8,217.1,1226.5,218.1,1230,212.3,1231.8,211.2,1228.3],[8.5,-1214.9,-684,-1224.2,-682,-1225.6,-688.2,-1216.3,-690.2],[7.5,1386.2,-1232.9,1385.7,-1229.9,1379.5,-1231,1383.7,-1233.3],[6.5,221.1,1216.3,221.5,1218.2,219.5,1218.7,220.9,1225.1,217.3,1225.9,215.5,1217.5],[7.5,1334.7,-959.1,1341.2,-947,1335,-943.7,1328.5,-955.8],[13,-1198.7,975.7,-1201.7,984,-1221.1,977.1,-1218.2,968.8],[2.5,402.7,1055.9,404.7,1061.2,398.6,1063.5,396.7,1058.2],[12.5,-955.1,1341.9,-948.6,1343.7,-950.4,1349.8,-956.8,1348],[7.5,-1243.5,-486.5,-1242.2,-478.6,-1254.2,-476.6,-1255.5,-484.6],[18.5,-1345.9,618.4,-1367.5,626,-1372.4,612.2,-1350.7,604.7],[5,41.1,1253.3,31.4,1257.9,27.7,1250.2,37.4,1245.6],[44.5,945.8,1384.8,907.5,1392.5,875.9,1304.7,916,1292],[11,-1017.6,-656.8,-1019.8,-668.5,-1011.9,-669.9,-1009.8,-658.2],[13.5,983.5,1334.1,984.5,1348.5,968.5,1349.5,967.6,1335.1],[5.5,-1140.1,-466.2,-1131.5,-466.6,-1131.2,-458.2,-1139.8,-457.8],[5,-1083.7,-477.2,-1084.3,-467.1,-1094.8,-467.7,-1094.2,-477.8],[2.5,-1199.2,-848.7,-1198.3,-844.1,-1208,-842.4,-1208.8,-847],[2.5,-1317,954.5,-1323.5,959.1,-1327.5,953.6,-1320.9,949],[2.5,-805.7,1114.8,-823.8,1115.1,-823.8,1111.9,-805.7,1111.6],[4.5,-1212,-636.8,-1220.6,-634.8,-1223.1,-645.5,-1214.6,-647.5],[2.5,156.4,1148.1,155.3,1142.7,168.2,1140.2,169.3,1145.6],[10,1346.4,-910.7,1348.9,-902.4,1335.6,-898.4,1333.1,-906.6],[11,-1159.8,-1340.6,-1153.8,-1340.4,-1154,-1335,-1160,-1335.2],[12.5,-1192.2,-896.1,-1205.8,-893.3,-1207.6,-901.5,-1193.9,-904.4],[2.5,-1067.8,1049.2,-1069.1,1070.7,-1071.9,1070.6,-1070.6,1049.1],[8.5,1217.1,-1140.4,1216.1,-1144.5,1227.5,-1147.5,1232.9,-1127,1242.3,-1129.5,1244,-1123,1228.8,-1119,1230.7,-1111.8,1214.4,-1107.6,1206.5,-1137.7],[6,-39,1338,-60.2,1347.8,-67,1333.2,-45.8,1323.4,-43.1,1329.2,-61.7,1337.8,-60,1341.5,-41.4,1332.9],[4,1392.7,198,1396.5,196.7,1400.3,208.2,1396.6,209.4],[3.5,-1075.5,-565.2,-1075,-559.1,-1078.3,-558.9,-1078.7,-565],[10,-952.9,1336.7,-948,1338.5,-949.6,1342.8,-954.5,1341],[16,-1284.3,-980,-1283,-972.5,-1300.9,-969.5,-1302.1,-977],[8.5,-1373.8,-1209.5,-1381.6,-1209.7,-1381.3,-1219.9,-1373.5,-1219.7],[2.5,1409.8,-949.6,1389.8,-946.7,1388.7,-954.8,1408.7,-957.7],[2.5,-962.3,-1395.8,-958.3,-1396.2,-957.9,-1391.4,-961.9,-1391.1],[9.5,1006.8,1075.5,998.5,1083,986.5,1069.9,994.7,1062.4],[8,45.9,1064.1,46,1058,52.7,1058.2,52.6,1064.2],[5.5,-1377.9,-1149.4,-1386.1,-1149.2,-1386.3,-1156.6,-1378.1,-1156.8],[11,1304.3,-1286.1,1308.9,-1287.7,1314.8,-1270,1310.1,-1268.5],[3,1102.2,-438.9,1105.8,-439.5,1106.4,-436.2,1102.8,-435.6],[4,1065.8,1002.4,1069.7,1011.6,1063.2,1014.4,1059.2,1005.2],[8,-1203.7,-536.4,-1216.3,-533.3,-1217.1,-536.5,-1204.5,-539.6],[11.5,-1340.2,1184.3,-1356,1186.6,-1357.8,1174,-1342.2,1170.3],[2.5,1003.6,1047.9,1006.4,1050.3,1002.2,1055.2,999.4,1052.8],[14.5,-1226.5,1141.4,-1224.1,1152.3,-1230.5,1153.7,-1232.8,1142.8],[2.5,1075.3,-346.2,1080.4,-339.1,1070.2,-331.8,1065.1,-338.9],[2.5,-1295.6,-443.5,-1292.3,-443.9,-1291.7,-439.8,-1295,-439.4],[10.5,-1187,-895.1,-1186.3,-892,-1192.7,-890.5,-1193.4,-893.7],[11,1103.9,-990.2,1108.3,-981.4,1099.1,-976.8,1094.7,-985.6],[4.25,-1062.8,-376,-1058.8,-375.2,-1059.5,-371.6,-1063.5,-372.4],[3,-637.1,-1243.1,-632.5,-1242.8,-633.1,-1234.8,-637.6,-1235.1],[10,1289.9,-1277.4,1295.9,-1278.6,1297,-1273.1,1291,-1271.9],[5.5,-1331.7,-1365.8,-1328.8,-1361.4,-1334.9,-1357.3,-1337.9,-1361.7],[5,1374.6,-1215.6,1375.6,-1212.3,1367.7,-1209.8,1366.6,-1213.1],[9.5,1142.9,1321.2,1152.4,1325,1147.9,1336.2,1138.3,1332.3],[7.5,-1125.2,-206.8,-1135.1,-206.1,-1136.7,-226.7,-1126.8,-227.5],[2.5,-1281.9,1219.6,-1278,1242.3,-1288.5,1244.1,-1292.4,1221.4],[11.5,-1194.7,1218.6,-1200.8,1226.7,-1207.6,1221.6,-1201.6,1213.6],[12.5,-1135.9,-746.1,-1152.2,-744,-1153.7,-754.7,-1137.4,-756.8],[9.5,-1134.5,-646.4,-1133.9,-641,-1140.8,-640.2,-1141.3,-645.6],[7.5,1336.4,-758.2,1327.5,-755.9,1323.8,-769.8,1332.7,-772.1],[12.5,-1080.7,-682.9,-1079.7,-674.7,-1085.5,-674,-1086.5,-682.2],[8.5,-1260,-659.7,-1257.6,-650.1,-1265.5,-648.2,-1267.8,-657.8],[3.5,295.3,1289.7,278.7,1292.1,277.3,1282.6,293.9,1280.2],[8,-1209.7,-1263.8,-1209.9,-1275.3,-1191.2,-1275.6,-1191.1,-1264.1],[3.5,1242.8,192.4,1244.3,199.9,1241.3,200.5,1239.8,193],[14,-1173.1,-1363.2,-1160.1,-1362.8,-1160.5,-1349.7,-1171.2,-1350,-1171,-1357.3,-1173.3,-1357.4],[5,-1293.4,-1252,-1284.3,-1251.6,-1284.6,-1246.1,-1293.7,-1246.5],[2.5,1034.7,-606.9,1036.2,-601.3,1033,-600.5,1031.5,-606.1],[6.5,-1216.5,-189.3,-1207.6,-188.2,-1211.3,-158.4,-1220.3,-159.5],[13,1383.5,-690.3,1388.6,-674.1,1377.7,-670.8,1372.7,-687],[2.5,296.7,1207.4,298.3,1222.6,286,1223.9,284.4,1208.7],[7.5,1250,1138.6,1257.1,1137.6,1259.2,1152.9,1252.2,1153.9],[14,1289,1208.4,1272.8,1209.8,1272.2,1203.9,1288.5,1202.4],[8,-1082.1,-557.6,-1080.4,-552.2,-1084.7,-550.9,-1086.4,-556.2],[7.25,1153.6,1280.3,1151.8,1277.9,1158.5,1272.9,1160.3,1275.3],[4,1388.9,-1373.3,1394,-1374.1,1394.5,-1370.5,1389.4,-1369.7],[8.5,-1221.4,-1321,-1220.9,-1324.7,-1216.3,-1324.1,-1216.8,-1320.4],[5.5,-1198.8,-768.2,-1210,-766,-1211.3,-772.6,-1200.1,-774.8],[16,-1401,633.7,-1402.9,627.4,-1394.9,625.1,-1393,631.4],[10,-1042.8,-411.6,-1043.1,-407,-1051.2,-407.5,-1050.9,-412.1],[6,-1364.4,-980,-1363.9,-977.2,-1375.4,-975.2,-1375.9,-977.9],[13,1362.8,1053.8,1352,1055.7,1349.6,1042.8,1360.5,1040.9],[13.5,1342.3,1366.2,1324.1,1366.6,1323.5,1337.4,1341.7,1337],[2.5,-1015.9,-201.5,-1013.1,-205.5,-1005.7,-200.3,-1008.5,-196.3],[4,-1052.4,717.1,-1051.1,719.7,-1067.2,727.5,-1068.5,724.8],[7.5,-1085.4,-246.5,-1085,-236.9,-1103.5,-236.3,-1103.8,-245.9],[10.5,1205.7,-1008.2,1207.6,-1003.5,1198.3,-999.9,1196.4,-1004.5],[10,-1015.4,-577.4,-1014.9,-571.2,-1018,-571,-1018.5,-577.1],[7,-1372.1,-1101.8,-1372.8,-1112,-1353.8,-1113.2,-1353.2,-1102.9],[11.5,1297.2,-1273.6,1302.5,-1274.8,1304.5,-1266.2,1301.7,-1265.5,1300.9,-1269.3,1298.4,-1268.7],[13.5,1359,704.6,1349.5,709.5,1343.1,697.2,1352.7,692.4],[3,-1182.4,-352.2,-1174.9,-352.6,-1174.7,-348.5,-1182.2,-348.2],[5,-1146.3,-704.1,-1151.8,-703.3,-1153.6,-714.5,-1148,-715.4],[12,-1265.9,1170.7,-1283.3,1173.8,-1286.4,1156.5,-1269.1,1153.3],[13,1338.5,1289.7,1322,1290.7,1321.7,1285.8,1338.2,1284.8],[9,-1242.2,-478.5,-1235,-479.3,-1233.9,-469.6,-1241.1,-468.8],[2.5,1376.9,244.8,1375.6,248.2,1372,246.8,1373.3,243.4],[7.5,-1039.3,-343.5,-1044.9,-344.9,-1043.5,-350.3,-1025.7,-345.9,-1027,-340.7,-1034.7,-342.6,-1035.1,-340.9,-1039.7,-342.1],[8.5,-1211.1,-915.2,-1209.9,-909.9,-1220.6,-907.5,-1221.8,-912.8],[13,1386.6,1248.8,1387.1,1274.6,1373.9,1274.8,1373.4,1249],[27,1216.6,-334.5,1172.6,-315.2,1161.5,-340.4,1205.5,-359.6],[2.5,-1137.8,-964.2,-1147.9,-961.3,-1149.9,-967.9,-1139.8,-970.9],[2.5,1223.4,-788.2,1238.5,-795,1240.8,-789.7,1225.7,-783.1],[5,-1316.9,-1345.1,-1311,-1344.7,-1311.8,-1332,-1317.7,-1332.3],[6.5,858.4,1220,870.9,1229.2,867.3,1233,855.1,1224.3],[11,-1190.4,-400.6,-1187.1,-400.5,-1187.3,-393.1,-1190.7,-393.2],[4.5,1203.2,-275.6,1213.8,-274.7,1213,-265.5,1202.5,-266.4],[4.5,-1058.4,-363.3,-1054.2,-363,-1054.9,-354.4,-1059,-354.7],[10,-1159.6,1110.7,-1163.5,1130,-1174.6,1127.8,-1170.6,1108.5],[2.5,-627.3,-1285.3,-623.4,-1285,-624.6,-1272.9,-628.4,-1273.3],[12.5,-1341.7,-1198.6,-1334.9,-1198.3,-1335.2,-1192.1,-1342,-1192.4],[3,-1151.7,-217.3,-1159.7,-216.1,-1162.2,-232.9,-1150.1,-234.7,-1148.3,-222.8,-1143.2,-223.5,-1142.2,-217.3,-1151.5,-215.9],[9.5,-1060.2,-573,-1059.9,-569.9,-1065.1,-569.5,-1065.4,-572.5],[2.5,-925.7,-853.3,-921.4,-851.2,-923.2,-847.5,-927.5,-849.6],[2.5,815.3,1288.5,819.5,1290.2,818.1,1293.6,814,1292],[2.5,1021.3,1350.7,1025.3,1350.8,1025.3,1354.8,1021.3,1354.8],[6.5,502.3,-1312.7,489.6,-1304,475.8,-1323.8,488.5,-1332.5],[7,1275.2,-1208.8,1272.6,-1217.2,1284.5,-1221,1287.2,-1212.6],[7.5,-1132.8,987.8,-1143.7,989.3,-1145,980.4,-1134.2,978.8],[10.5,1208.5,1075.6,1210.1,1085.3,1198.8,1087.1,1197.3,1077.4],[2.5,1060.7,-792.4,1051.5,-786.5,1037.2,-808.5,1046.4,-814.4],[13,-1265.4,-877,-1261.6,-862.6,-1276.9,-858.6,-1280.7,-873],[15,-1292.2,1122.1,-1289,1140.2,-1301.7,1142.5,-1305,1124.4],[2.5,-969.1,-1285.8,-968.1,-1280.3,-975.1,-1279,-976.1,-1284.5],[21,-1330.9,1251.3,-1356.8,1255,-1365.2,1196.5,-1339.2,1192.9],[4,2.5,1382.3,7.3,1398.4,-3.8,1401.6,-8.5,1385.5],[10.5,-1306,-1244.5,-1315.3,-1244.4,-1315.4,-1249,-1306.1,-1249.1],[6.5,-1170.5,-663.6,-1163.7,-664.4,-1163.1,-659.6,-1169.9,-658.7],[9,1169.8,998.9,1175.1,997.4,1177.2,1004.7,1171.9,1006.2],[13.5,-953,1370.8,-954.1,1375,-961.4,1373.1,-960.3,1368.9],[19.5,-1166.1,1359.9,-1170.7,1348.2,-1122.3,1329.6,-1117.6,1342.1,-1118.9,1355.5,-1153.8,1369.9,-1158.8,1357.1],[3,-1276.4,-1362.3,-1272.9,-1362.5,-1272.3,-1354.3,-1275.7,-1354],[2.5,152.2,1277.2,152.6,1274.3,160.9,1275.8,160.4,1278.6],[2.5,1226.1,276.1,1225.5,285.1,1212.8,284.2,1213.2,278.2,1223.5,278.9,1223.7,276],[13,988.1,1325.3,971.6,1327.3,969.6,1310.6,986.1,1308.6],[2.5,-159.2,1374.2,-157.9,1376.8,-176.5,1386.2,-177.8,1383.7],[3,1254.9,184.1,1255.7,187.8,1253.1,188.3,1254.2,193.5,1249.2,194.4,1247.5,185.6],[7,-1083.2,-639.1,-1077.9,-639.6,-1077.8,-638.6,-1075.5,-638.9,-1074.9,-633,-1082.4,-632.1],[9,-1291.9,-387.3,-1313,-382.8,-1315.8,-395.1,-1294.6,-399.7],[10,1288.2,-241.4,1289.3,-236.2,1283.2,-234.9,1282.1,-240.1],[9,1027.8,-949.6,1029.9,-944.4,1025.7,-942.6,1023.5,-947.9],[2.5,1329,-816.1,1335,-817.4,1337.3,-806.3,1341.2,-807.1,1341.7,-804.4,1331.8,-802.4],[10,-1307.8,609,-1302.6,619.6,-1308.5,622.5,-1313.7,611.9],[2.5,-1381.4,1021.7,-1379.6,1026.1,-1385.4,1028.4,-1387.2,1024],[12,1159.8,1307.7,1154.1,1312.6,1144.9,1303.4,1151.6,1298],[2.5,1248.5,-1371.1,1244,-1400.8,1249.6,-1401.6,1254,-1371.9],[2.5,-1328,1073.6,-1323.8,1086.7,-1337.5,1091.1,-1341.7,1077.9],[2.5,66.3,1208.2,67.9,1213.2,62.6,1215,61,1209.9],[11,-1286.5,-798.1,-1302.7,-794.2,-1305.7,-806.7,-1289.5,-810.6],[10,1258.7,-983.8,1262.2,-975.5,1258.7,-974.1,1255.3,-982.4],[7.5,-1063.6,-346.6,-1057.7,-346.2,-1058,-341.3,-1064,-341.7],[6.5,212.2,1325.3,217.6,1324.7,219,1336.5,213.6,1337.1],[6.5,1281.8,-1192.6,1284.2,-1185.1,1278.8,-1183.5,1276.5,-1190.9],[2.5,1002.5,-1145.7,1007.1,-1144.4,1006,-1140.6,1001.4,-1141.9],[2.5,345.5,1011.6,340.5,1012.1,339.7,1004.3,344.6,1003.7],[14,246,1381,249.8,1380.2,250.1,1381.7,253.9,1380.9,258.1,1400.9,250.5,1402.4],[7,-1219.1,-448.3,-1230.5,-447.1,-1231.2,-454.1,-1219.8,-455.3],[2.5,1093.1,-736.3,1095.8,-732.2,1092.1,-729.8,1089.4,-733.9],[5,-1308.8,-1260.5,-1304.8,-1260.8,-1304.4,-1256.2,-1299.3,-1256.5,-1299,-1252.4,-1308.1,-1251.8],[41,-1315.6,-52.5,-1310.6,-38.8,-1336.3,-29.4,-1341.4,-43],[2.5,-1055.4,-1266.9,-1054.9,-1261.9,-1062.1,-1261.2,-1062.6,-1266.2],[2.5,1392.7,-1216.4,1394.8,-1209.9,1388.8,-1208,1386.7,-1214.5],[12.5,-1227.4,-822.9,-1226.6,-819.5,-1234.5,-817.8,-1235.2,-821.2],[13.5,1316.2,1285.2,1300.2,1286.2,1299.9,1280.5,1315.9,1279.5],[6.5,1413.6,-810.2,1416.7,-798.4,1384,-790,1382.9,-794.4,1380.4,-793.7,1381.5,-789.3,1372.9,-787.1,1369.9,-798.9],[2.5,1293,-545.8,1294.5,-537,1286.9,-535.6,1285.4,-544.5],[12,-1280.3,-839.1,-1294.4,-836.2,-1297.3,-850.7,-1283.3,-853.6],[7.5,1339.5,-683.7,1327.9,-680.5,1326.4,-686.1,1329.7,-687,1328.9,-690.1,1337.2,-692.4],[10,-1046.3,-598.2,-1042.2,-598,-1042.8,-588.4,-1046.9,-588.6],[7.5,1349.2,-903.4,1358.9,-885.5,1347.8,-879.6,1338.1,-897.4],[2.5,319.2,1376.5,323.9,1375.8,325.6,1387,321,1387.7],[2.5,1283,388.5,1286.5,388.3,1286.7,392.8,1283.2,392.9],[5,1409.1,155.4,1381.2,170.2,1376.2,161,1404.1,146.1],[7.5,-1203.8,1235,-1186.7,1249.7,-1192.5,1256.4,-1209.6,1241.8],[2.5,1008,-615.1,988.1,-609.5,985.7,-617.7,992.8,-619.7,995,-618.4,1003.4,-623.1],[2.5,1173.7,261.5,1178.5,261.7,1178.3,265.2,1173.6,265.1],[4,-1296.6,-1315.8,-1301.5,-1315.9,-1301.3,-1320.2,-1296.4,-1320],[6,-932.4,1356.8,-933.6,1361.1,-943.8,1358.3,-942.5,1354],[5.5,-1195.7,-750.5,-1195,-746.8,-1200.3,-745.9,-1201,-749.5],[2.5,1262.5,-731.4,1274.6,-734,1276.7,-724.7,1264.5,-722.1],[4,1280,241,1279.8,227.7,1276.8,227.8,1276.7,213.9,1282.1,213.8,1282.2,225.2,1288.3,225.1,1288.5,240.9],[3,-1208.8,-842.6,-1203.8,-842.5,-1203.8,-839.2,-1208.8,-839.3],[4,1152.6,1124.6,1154.1,1127.5,1148.3,1130.4,1146.9,1127.6],[5,1061.9,1051.5,1063.2,1052.9,1068.1,1048.4,1072.5,1053.2,1065.4,1059.6,1059.7,1053.5],[5,-987.1,875,-981.3,886.7,-991.3,891.7,-997.1,879.9],[9.5,-1146.5,-297,-1144.7,-283.7,-1155.7,-282.1,-1157.5,-295.5],[8,-1073.1,-1397.5,-1053.7,-1397,-1054.1,-1380.8,-1073.6,-1381.3],[2.5,1282.9,26.4,1291.5,25.8,1291.8,30.5,1283.3,31.2],[2.5,1359,-919.2,1360.3,-914.9,1356,-913.6,1354.7,-917.9],[9.5,-1348.2,-1326,-1338.1,-1325.5,-1338.6,-1316.7,-1348.7,-1317.2],[10,1362.5,1172.3,1363.7,1189.4,1352.6,1190.2,1351.4,1173.1],[3.5,1199.1,211.3,1200.7,216.9,1196.2,218.2,1194.6,212.7],[5,-1222.2,-361.7,-1218.2,-362.1,-1217.3,-352.9,-1221.4,-352.5],[11,-1212.9,-1333.7,-1220.5,-1333.8,-1220.2,-1352.1,-1212.6,-1352],[4.5,743.5,-1201.8,746.8,-1186.6,739.5,-1185.1,736.3,-1200.2],[2.5,-848.5,888.6,-845.2,887.7,-844.2,891.3,-847.5,892.2],[3.5,-670,-1357.8,-662,-1358.8,-661,-1351.2,-669,-1350.1],[2.5,1331.9,713.3,1338.7,711.7,1340,717.1,1333.2,718.8],[3,1007.6,1051,1009.3,1053,1004.8,1057,1003,1055],[6.5,-1060.7,-1325,-1080.3,-1325.1,-1080.3,-1331.4,-1060.7,-1331.3],[4.5,1398.5,-1334.4,1399.5,-1328.2,1391.5,-1326.9,1390.5,-1333.1],[12,-1198.2,-929.8,-1193.3,-913.5,-1207.4,-909.4,-1212.3,-925.6],[7,-1119.7,-1380.3,-1114.2,-1380.1,-1114.4,-1373.4,-1120,-1373.6],[6.5,847.8,1208.6,859,1216.6,850.5,1228.5,839.3,1220.4],[2.5,-948.6,761.8,-945,782.7,-954.9,784.4,-958.5,763.5],[14.5,1159.4,1079.2,1147.3,1082.3,1145.5,1075.6,1157.6,1072.5],[2.5,1352.7,527.3,1339.8,525.8,1340.7,507.5,1353.9,504.2],[14.5,-1264.7,1214.2,-1280.6,1216.3,-1281.9,1206.1,-1266,1204],[2.5,-857.9,1095.9,-856.3,1094.3,-840.4,1111,-842.1,1112.6],[9.5,1286.2,1319.7,1279.4,1320.1,1279.1,1316,1286,1315.5],[6.5,1337.3,1174.1,1344.2,1173.6,1344.5,1178.9,1337.7,1179.3],[5.5,1260.9,-1114.2,1264.2,-1108,1257.7,-1104.5,1254.4,-1110.7],[5,-13.9,1324,-17.6,1314.6,-.3,1307.9,3.4,1317.3],[6.5,-1280.8,1202.7,-1282,1194.4,-1263.5,1191.8,-1262.3,1200.2],[2.5,1391.8,244.6,1381.3,248.2,1380.1,244.9,1390.6,241.3],[6.5,-1328,-819.1,-1324.4,-802.7,-1335,-800.4,-1338.6,-816.8],[3.5,144.6,490.9,138,490.8,138.5,467.7,145.1,467.9],[9,1363.3,-1218.7,1364.8,-1214.2,1359.7,-1212.5,1358.2,-1217],[9.5,1377,978.1,1367.8,979.5,1365.4,963.2,1374.6,961.8],[4,-1289.2,1295.1,-1280.7,1304.3,-1285.9,1309.1,-1294.4,1299.8],[13,1064.5,1373.7,1065.1,1388,1049.3,1388.6,1048.7,1374.4],[5,-1278.5,-957.6,-1273.4,-958.5,-1272.3,-951.7,-1277.4,-950.8],[8,-1103.5,-627.2,-1102.8,-620.4,-1110.1,-619.6,-1110.9,-626.5],[2.5,511.6,1065.3,515.5,1064.8,516.2,1069.7,512.3,1070.2],[14.5,-961.8,1374.1,-954,1376.4,-955.5,1381.5,-963.3,1379.2],[5.5,199,1236.4,176.6,1241.2,172.5,1222.4,194.9,1217.6],[3,1022.1,-605.4,1025.4,-607.4,1028.3,-602.6,1025,-600.6],[8,-1100.2,-356.6,-1093.7,-356.5,-1093.8,-351.4,-1100.2,-351.5],[6.5,1314.6,-711.5,1329.7,-715.3,1332,-706.4,1325.6,-704.8,1325.2,-706,1322,-705.2,1322.5,-703,1319.2,-702.2,1318.1,-706.6,1316,-706],[8.5,1344.1,1156.9,1347.5,1157.1,1347.1,1165.9,1351.2,1166,1351.3,1162.6,1358.2,1162.8,1357.9,1171.3,1351,1171.1,1350.9,1173.2,1343.5,1172.9],[74,-1356.8,-60.8,-1350,-42.1,-1362.3,-37.7,-1363.8,-41.8,-1366.2,-40.9,-1367.7,-44.9,-1365.2,-45.8,-1369.1,-56.4],[6,920.8,1065.5,931.1,1077,919.7,1087.2,909.4,1075.6],[2.5,-1008.7,-1361.8,-1003.8,-1361.6,-1004.1,-1355.4,-1009,-1355.7],[2.5,1213.4,284.7,1218.9,285.1,1218.7,288.4,1213.2,288],[14.5,-958.3,1330.5,-953.8,1331.7,-956,1339.4,-960.5,1338.1],[7.5,146.3,1356.4,152.1,1355.4,153.7,1364.8,156.6,1364.3,157.6,1370,154.7,1370.5,155.6,1376.3,149.8,1377.3],[2.5,990.5,-734.3,994.1,-729.8,986.5,-723.9,982.9,-728.5],[10.5,471.1,-1303.1,460.3,-1296.4,449.9,-1313,460.7,-1319.7],[9.5,456.2,-1356.4,454.8,-1364.6,481.4,-1369.3,481.8,-1367.1,479.6,-1366.8,480.6,-1360.7],[5,-1013.2,-1357.6,-1020.9,-1357.8,-1020.5,-1367.2,-1012.9,-1366.9],[5,-1069.4,-377.8,-1065.4,-377.5,-1065.8,-372.4,-1069.7,-372.7],[2.5,1299.8,-1130.1,1301.1,-1126.6,1297.9,-1125.4,1300,-1119.6,1296.5,-1118.3,1293.1,-1127.6],[3.5,-1167,-214.4,-1166.6,-208.2,-1172.4,-207.8,-1172.8,-214],[14.5,-1003.7,-570.6,-1003.8,-578.5,-998.7,-578.6,-998.5,-570.7],[2.5,761.4,-1075.6,767.5,-1074.8,766.8,-1069.7,760.7,-1070.5],[4,1128.4,1147.6,1131,1152.1,1126.7,1154.5,1124.1,1150],[3,89.4,1377.1,81,1378.7,79.6,1371.9,88.1,1370.3],[7,-1138.9,-571,-1132.1,-570.5,-1132.7,-561.7,-1139.4,-562.1],[4,1060.5,969.7,1062.8,976.5,1050.1,980.7,1047.8,973.9],[16.5,1285.3,958.6,1287.5,973.1,1276.7,974.8,1274.5,960.2],[3,1007.9,1053.2,1013.6,1058.2,1009.7,1062.6,1004,1057.5],[10.5,1242,-1062.4,1242.5,-1059.8,1234.1,-1058.2,1233.6,-1060.8],[2.5,-945.7,-558,-940.5,-557.4,-940.8,-554.3,-946,-554.9],[4.5,-1287.6,-1295.8,-1276.3,-1295.2,-1276.6,-1290.2,-1287.8,-1290.8],[4,416.5,1095.6,422.2,1094.9,423.1,1103.4,417.5,1104],[2.5,1065.1,-675,1066.6,-668.4,1054.7,-665.7,1053.2,-672.2],[15.5,1394.8,1369.3,1395.8,1385.8,1380.2,1386.1,1378.8,1370.3],[7.5,1371.4,-1253.9,1372.7,-1248.7,1366.7,-1247.2,1365.4,-1252.3],[3.5,-1342.5,705.1,-1339.9,712.1,-1347.3,714.9,-1349.9,707.9],[6.5,-1170.6,-394.1,-1172.5,-379.1,-1182.7,-380.4,-1180.7,-395.4],[5.5,-1194,-303.8,-1193.5,-293.2,-1204.5,-292.6,-1205,-303.2],[5.5,973.9,1090.7,986.9,1101.9,983,1106.4,970,1095.2],[13.5,-1224.3,-1328.9,-1224.7,-1332.8,-1221.5,-1333.2,-1221,-1329.3],[3.5,1317.2,66.3,1311.2,67,1310.3,58.9,1316.3,58.2],[7.5,1252.2,-968.5,1241.9,-963.5,1236,-975.7,1246.3,-980.6],[8.5,-1286,-1285.6,-1279.4,-1285.2,-1279.7,-1280.7,-1286.3,-1281],[10,-1361.6,-933.3,-1360.2,-926.8,-1366,-925.6,-1367.3,-932.1],[13.5,-1303.5,-869,-1320.7,-864.6,-1322.8,-872.8,-1305.7,-877.3],[7,223.8,1228.6,224.8,1233.6,219.2,1234.8,218.1,1229.8],[6,1386.7,-1373,1387.6,-1366.8,1378.9,-1365.5,1378,-1371.8],[3.5,-1385.6,730.7,-1404.8,738.1,-1409,727.5,-1389.8,720.1],[2.5,152.3,1120.8,149.4,1116.2,154.7,1112.9,157.6,1117.5],[8,1223.1,1257.9,1232.5,1257.5,1233.3,1273,1223.9,1273.4],[4,292.1,1245.1,276.5,1249.5,273.3,1238.2,288.8,1233.8],[6.5,1397.3,8.9,1398.6,17.6,1382.3,20,1381,11.2],[11,-1088.9,-1401.8,-1082.6,-1401.6,-1082.8,-1393.5,-1089.1,-1393.7],[2.5,-1160.6,-892.2,-1157.2,-892.7,-1156.8,-889.3,-1160.1,-888.9],[6,215.2,1217.8,217.5,1227.2,211.6,1228.6,209.3,1219.2],[5.5,-924.8,1120.7,-923.8,1123.7,-928,1125,-929,1122.1],[4,1231.8,-956.2,1221.2,-950.3,1218.2,-955.6,1228.8,-961.5],[6,393,1284.4,395.4,1308.7,403.9,1307.9,404.8,1317.5,365.7,1321.3,362.4,1287.4],[5,8.1,1316.8,3.9,1307.8,20.1,1300.4,24.3,1309.3],[14.5,1203.1,972.3,1194.7,973.8,1191.7,957.9,1200.1,956.4],[2.5,1332.6,108.2,1335.7,118.3,1331.5,119.6,1328.3,109.6],[11.5,-1347.6,-1181.8,-1347.6,-1191.4,-1334.1,-1191.3,-1334.2,-1181.8],[4.5,65.4,1358.3,58.3,1360.4,56.1,1353.2,63.3,1351.1],[6.5,1287.9,-732,1289.6,-723.1,1282.1,-721.7,1280.4,-730.7],[2.5,-825.5,1151.4,-823.5,1156.6,-828.6,1158.6,-830.6,1153.4],[7,1370.9,-264.6,1363,-264.4,1362.6,-278,1364.6,-278.1,1364.5,-280.9,1369.3,-281.1,1369.4,-276.1,1370.5,-276.1],[4.5,-1117.1,-271.9,-1108.9,-272.7,-1107.9,-262.8,-1116.1,-261.9],[2.5,-893.9,798.6,-890.5,804.2,-902.9,811.7,-906.3,806.1],[4,915.9,1118.4,920.5,1122.8,917,1126.4,912.4,1122.1],[5,1097.1,846.3,1121.3,877.2,1113.2,883.4,1107.2,875.8,1102.9,879,1084.8,855.8],[6,1127.2,1099.1,1130.7,1096.1,1138.9,1105.8,1135.4,1108.8],[6,-1019.9,-1382.9,-1016.2,-1382.7,-1016.7,-1375.3,-1020.4,-1375.6],[10.5,-1130.4,-721.6,-1147.3,-719.4,-1148.9,-731.9,-1132,-734.1],[3.5,1372.9,-1211.2,1376.4,-1211.5,1376.7,-1207.8,1373.1,-1207.5],[14.5,-1041.8,-643.5,-1053.9,-641.6,-1055.1,-648.7,-1043,-650.6],[8,-1063.9,-587.1,-1054,-586.5,-1054.3,-581.6,-1064.2,-582.2],[12,1353.1,690.8,1343.3,695.9,1336.8,683.6,1346.7,678.5],[3.5,68.1,1362.5,70.7,1372.4,62.1,1374.6,59.5,1364.7],[2.5,1138.5,-1073.4,1134.9,-1070,1131.7,-1073.3,1135.3,-1076.8],[2.5,-1386.2,993.8,-1384,997.5,-1389.6,1000.6,-1391.7,996.9],[15,1253.4,937.3,1256.2,953.2,1247.5,954.7,1244.7,938.9],[3,58.4,1088.9,63.9,1101.1,56.3,1104.5,50.8,1092.4],[4,907.7,1103.6,917.6,1113.5,913.9,1117.2,903.9,1107.2],[4,1252.7,-956.1,1256.4,-949.5,1246,-943.7,1242.2,-950.3],[6,1257.5,-933.8,1260.7,-927.9,1255.4,-925,1252.2,-930.9],[9,-1106.4,-601.9,-1106.1,-589.6,-1113.8,-589.4,-1114.2,-601.7],[5.5,-1072.2,-545.2,-1070.4,-532.8,-1077.9,-531.8,-1079.7,-544.2],[3.5,-1368.5,1203.8,-1368,1207.2,-1381.8,1209,-1382.2,1205.7],[8,1257,1245.9,1257,1239.5,1269.1,1239.4,1269.1,1245.8],[16.5,1373.2,-690.4,1357.5,-685.5,1353,-699.4,1368.7,-704.4],[4.5,-28.9,1076.2,-22.4,1084.2,-28.3,1088.9,-34.8,1080.9],[4.5,1184,-1058.1,1148.7,-1038.7,1136.1,-1065.4,1166.9,-1082.7],[16,1191.3,771.8,1196.4,776.7,1190.9,782.2,1185.8,777.3],[4.5,1337.8,-120.7,1338,-116.6,1313.2,-115.6,1313,-119.7],[3.5,1124.2,-753.6,1129.4,-754.6,1130.3,-749.9,1125.1,-749],[4.25,-1243.5,-1392.2,-1252.6,-1392.3,-1253.2,-1396.9,-1245.4,-1400.3],[7,-1247.9,-796.6,-1246.8,-791.4,-1256.5,-789.2,-1257.7,-794.5],[2.5,1021.2,-844.6,1027.4,-847.5,1034.8,-831.9,1028.6,-829],[7.5,1217,-1227.2,1222.5,-1229,1223.7,-1225.1,1228.4,-1226.6,1229.9,-1222,1219.8,-1218.7],[8,-1255.1,1061.8,-1252.2,1076.7,-1269,1079.9,-1271.9,1065],[2.5,-1175.1,-1380.4,-1174.5,-1384.7,-1170.4,-1384.1,-1171,-1379.8],[43.5,-1297.1,-328.1,-1311,-328.6,-1311.6,-340.6,-1289.4,-340.1],[12.5,-1146.9,846.5,-1162.9,866.2,-1177.3,854.8,-1161.3,835],[5.5,-1315.6,565.3,-1314.7,568.6,-1319.7,570,-1320.7,566.6],[15,1286.8,1074.4,1288.4,1084.9,1280.8,1086,1279.2,1075.5],[6.5,-1192,1152.8,-1208.6,1153.4,-1208.9,1143.4,-1192.3,1142.8],[5.5,992.3,-872.3,995.3,-867.3,989.1,-863.7,986.1,-868.7],[3.5,234.6,1226.3,235.8,1231.3,229.3,1232.9,228.1,1227.9],[18.5,1158.7,801.7,1164.9,808.7,1161.2,812,1154.9,805],[5.5,-1150.2,-465.8,-1141.9,-464.6,-1142.8,-458.1,-1151.1,-459.3],[2.5,-1318.4,-1213.2,-1302.5,-1212.5,-1303,-1201.4,-1318.9,-1202.1],[13.5,-1213.2,-828.6,-1225.5,-826.5,-1226.7,-833.7,-1214.4,-835.7],[63,-1309.2,-79.3,-1303.8,-64.7,-1332.6,-54.2,-1331,-49.9,-1342.4,-45.7,-1349.3,-64.6,-1337.9,-68.8,-1333.9,-57.8,-1330.9,-58.9,-1334.9,-69.9],[2.5,-1060,1315.2,-1052.1,1314.7,-1051.4,1327.4,-1059.3,1327.8],[7.5,1190.9,1384.6,1175.9,1382.3,1179.1,1361.4,1194.2,1363.7],[22.5,-1360.4,-89,-1367.9,-87.6,-1371.7,-107.6,-1352.4,-111.2,-1348.7,-91.2,-1354.6,-90.1,-1354.2,-88.2,-1360,-87.2],[8,-1130.5,-694.4,-1127.6,-675.8,-1142.3,-673.5,-1145.3,-692.1],[8,-1215.6,1219.7,-1203.3,1229.2,-1209.8,1237.5,-1222.1,1228],[9,1262.6,1202.2,1252.9,1202.6,1252.4,1192.8,1262.1,1192.3],[14,1265.3,956.9,1257.6,958,1256.8,952.8,1264.6,951.7],[14.5,1167.6,774.1,1171.3,780.1,1164,784.6,1160.3,778.5],[4.5,-1357.8,-1049.6,-1357.5,-1042.1,-1384.2,-1041,-1384.4,-1046.3,-1377.2,-1046.6,-1377.3,-1048.8],[26.5,-1053.7,1401.9,-1067.5,1403.6,-1068.9,1393,-1055.1,1391.2],[4.5,1384.9,-1326.5,1398,-1327.1,1398.4,-1317.5,1385.3,-1316.9],[14,1378.3,957.1,1369.1,959,1366,944.1,1375.2,942.2],[10.5,-1351.4,-1266.5,-1342.3,-1266.1,-1342.6,-1260.2,-1351.7,-1260.5],[5,1366.6,-1213.1,1369.3,-1204.6,1362.7,-1202.5,1360,-1211],[9,-989.1,-289.4,-985.5,-332.2,-971.9,-331.1,-971.6,-322.9,-973.1,-316.5,-975.5,-288.3],[8,-1298.6,1296.9,-1288.2,1309.9,-1295.3,1315.5,-1305.6,1302.4],[2.5,-973.1,-1278.4,-970.1,-1278.7,-969.7,-1274.9,-972.7,-1274.6],[3,1221.2,188.2,1224.6,187.5,1226,194.2,1222.6,194.9],[6,1065.5,1188.1,1069.3,1192.9,1061.6,1198.9,1057.9,1194.1],[7,1318.1,-908.4,1321,-903,1308.7,-896.4,1305.8,-901.7],[4,992.5,1022.3,993.9,1025.5,987.6,1028.2,986.3,1024.8],[6,285.7,1307.7,281.7,1308.2,280.6,1300.2,287.1,1299.3,286.8,1296.8,290.8,1296.3,291.1,1298.3,296.1,1297.7,297.2,1306.2,294,1306.6,293.7,1304.3,285.4,1305.4],[2.5,519.7,-1265.8,521.4,-1261.1,517.3,-1259.6,515.6,-1264.4],[2.5,-1007.9,745.2,-998.5,746.2,-990.2,750.7,-984.3,758,-981.6,767.1,-982.7,776.4,-987.2,784.6,-994.6,790.5,-1003.7,793.1,-1013.1,792.1,-1021.4,787.6,-1027.3,780.2,-1029.9,771.2,-1028.9,761.9,-1024.3,753.7,-1017,747.8],[6,1232.5,214.3,1235.8,231,1229.6,232.2,1226.3,215.5],[2.5,-1059,1157,-1061.9,1166.8,-1079,1161.8,-1076,1152],[5,-1289.5,621.1,-1298.2,625.6,-1299.6,622.9,-1290.9,618.4],[17,1239.3,975.9,1229.8,976.7,1229.3,970.7,1238.7,969.8],[13,-1388,392.6,-1393.4,394.6,-1396.5,385.8,-1391.1,383.9],[2.5,-1292,-1230.2,-1285.3,-1229.9,-1285.6,-1223.4,-1292.3,-1223.7],[8,-1084.6,-565.3,-1092.3,-565.2,-1092.5,-576.2,-1084.8,-576.4],[10,-1231,1007.5,-1231.1,1018.8,-1241.3,1018.7,-1241.2,1007.4],[2.5,-1101.2,1009.8,-1097.4,1009.7,-1097.3,1013.4,-1105.7,1013.5,-1105.8,1003.4,-1101.3,1003.3],[8,-1163.7,-692.5,-1174.8,-690.9,-1176.5,-702.3,-1165.4,-703.9],[19,1246.2,961.9,1236.8,963.4,1235.7,956.4,1245,955],[36.5,-1317.3,-324.2,-1329.6,-324.7,-1328.9,-340.3,-1316.5,-339.8],[2.5,-21.6,1133.3,-12,1144.5,-16.4,1148.3,-26,1137],[4,1117.4,-395.9,1116.2,-398.9,1112.3,-397.3,1109.6,-403.9,1115.8,-406.4,1116.7,-404.3,1119.8,-405.6,1122.9,-398.1],[4.5,1385,-711.9,1370.8,-706.8,1366.5,-718.6,1380.6,-723.8],[14,1193.3,746.6,1186.8,743.3,1188.6,739.8,1195.1,743],[11,1123,1000.7,1126.3,1004.6,1121.1,1039.5,1105,1021.7,1104.1,1022.5,1099,1016.8],[10,1375.6,1283.4,1362.9,1284,1362.6,1275.6,1375.2,1275],[3,-89.8,1105.4,-85.8,1109.4,-87.9,1111.5,-91.9,1107.5],[2.5,903.9,-689.2,895.1,-682.5,875.6,-707.7,884.5,-714.4],[10.5,-1013.1,-576.8,-1008.3,-576.7,-1008.3,-570.9,-1013.2,-571],[10.5,1392.6,1169,1392.9,1172.8,1385.9,1173.4,1386.4,1179.2,1388.3,1179,1388.8,1185,1376.6,1186.1,1375.2,1170.5],[5,-1377.5,-1172.9,-1395.8,-1172,-1396.2,-1180.6,-1378,-1181.5],[4,1001.3,143.5,1020.6,143.2,1020.8,152.6,1001.4,153],[2.5,-930.3,871.8,-917.1,888.1,-923.7,893.5,-936.9,877.1],[11,1356,297,1360.6,304.7,1351.1,310.5,1349,307,1343.2,310.5,1340.6,306.3],[2.5,1247.4,-319.8,1243.2,-313.4,1239.2,-316.1,1243.5,-322.4],[7.5,1036,1052.6,1020.9,1059.7,1011.9,1040.6,1027,1033.5],[7,908.7,-761.1,918.7,-766.4,927.4,-750.5,917.4,-745.2],[2.5,978.7,-712.6,981.8,-707.6,973,-702.4,970,-707.4],[5,-348.2,1308.3,-335.6,1309.3,-336.4,1319.3,-349,1318.3],[5.5,-1122.3,-409.6,-1122.4,-416.3,-1104.4,-416.7,-1104.2,-409.9],[11.5,-1202.2,-572,-1210.2,-570.4,-1213.9,-589.1,-1205.8,-590.6],[42,1334.6,-127.5,1325,-136,1316.2,-126.1,1304.3,-136.4,1313.3,-146.5,1302.5,-156,1313.1,-168,1323.8,-158.8,1332.7,-168.8,1344.5,-158.4,1335.4,-148.2,1345.3,-139.6],[2.5,-2.1,1126.6,2.7,1132.3,-4.7,1138.6,-9.5,1132.9],[2.5,1327.7,232.4,1328.7,235.1,1323.5,237.1,1322.5,234.3],[2.5,-940.8,1026.9,-940.9,1032.4,-945.8,1032.4,-945.8,1026.9],[10.5,1316.9,-957.2,1320.1,-951.3,1311.5,-946.7,1308.4,-952.6],[15.5,-1215.8,1012,-1215.8,1025.3,-1229.1,1025.2,-1229,1011.9],[2.5,1307.8,516.4,1313.9,516.7,1313.4,525.6,1307.3,525.3],[3,-1027.7,-317.3,-1023.2,-316.2,-1025.2,-307.9,-1029.7,-309],[5.5,-1254.1,-959.7,-1253.3,-954.8,-1257,-954.2,-1257.8,-959.1],[10.5,1333.8,-1292.6,1338.4,-1277.1,1333.6,-1275.7,1329,-1291.2],[2.5,-29.4,1059.6,-47.4,1054.3,-44.6,1044.9,-26.6,1050.1],[8.5,1329,862.9,1326,853.7,1365.3,840.9,1368.4,850.2],[17.5,1179.4,776,1173.2,780.4,1164.2,768,1170.4,763.6],[11.5,-1148.1,-809.3,-1160.2,-807.3,-1161.5,-814.9,-1149.5,-816.9],[10.5,1194.7,1003.4,1195.7,1009.6,1192,1010.2,1191,1004],[5,1394.3,-280.8,1391.6,-290.2,1400.4,-292.7,1403.1,-283.3],[6.5,-1047.5,-560.3,-1053.3,-560,-1053.9,-571.1,-1051.6,-571.3,-1051.9,-576.2,-1046.3,-576.4,-1046,-569.1,-1043.1,-569.2,-1042.7,-561.1,-1047.5,-560.8],[10,1223.1,1337.3,1222.8,1331.2,1235.5,1330.4,1235.9,1336.5],[2.5,-1078.2,961.5,-1075.5,960.9,-1070.7,981.8,-1073.4,982.4],[2.5,-954.7,-556.8,-951.9,-556.4,-953,-548.5,-955.8,-548.9],[36,1263.1,-821.9,1245.7,-811.6,1228.5,-840.4,1246,-850.6],[6,-1152.4,-682.6,-1148.5,-683,-1147.7,-676.5,-1151.6,-676],[17,956.5,1306.9,937.6,1307.7,937,1292.5,956,1291.8],[8.5,1100.4,1299.4,1093,1300.2,1091.4,1285.5,1098.8,1284.7],[8,1224.9,-1084.1,1232.6,-1085,1234.7,-1066,1228.8,-1065.3,1227.9,-1074.3,1226,-1074.1],[12,-1232.2,-784.4,-1241.8,-782,-1245.5,-797,-1235.9,-799.3],[5,934.6,1288.4,935.7,1293.1,932.6,1293.9,931.5,1289.1],[29,1197.7,-816.2,1215.2,-826.4,1232.2,-797.9,1214.8,-787.6],[2.5,-729.8,-1269.5,-729,-1258.6,-756.4,-1256.7,-757.1,-1267.6],[2.5,1332.2,-1297,1333.6,-1292.5,1329,-1291.2,1327.6,-1295.6],[3,944.1,-706.1,946.9,-701.4,938.7,-696.6,935.9,-701.3],[8,-1190.2,-1249.7,-1190.3,-1257.3,-1184.4,-1257.4,-1184.2,-1249.8],[2.5,-749.7,1205.8,-723.9,1224.6,-725.8,1227.3,-748.9,1210.5,-764.9,1232.3,-744.9,1246.8,-746.7,1249.2,-769.4,1232.7],[4.5,-19,1388,-36.5,1394.4,-39.7,1385.8,-22.2,1379.4],[4.5,1125.8,1090.3,1127.4,1093.2,1121.4,1096.4,1119.8,1093.5],[5.5,967.3,949.2,973.2,968.6,962.5,971.9,956.6,952.5],[13,1238.9,-1030.5,1243.2,-1032.2,1246.8,-1022.9,1242.5,-1021.2],[2.5,-171.3,1399.8,-172.4,1392.2,-157.7,1390.1,-156.5,1397.7],[11.5,-1123.7,1017.2,-1124.2,1029.1,-1145.8,1028.2,-1145.3,1016.3],[11,-1186.1,-537.6,-1185.3,-534,-1195.6,-531.7,-1196.5,-535.3],[12,-1312.2,-976.9,-1310.8,-970.7,-1316.7,-969.4,-1318,-975.7],[3,-954.5,896.7,-949.1,907.9,-956,911.3,-953.9,915.8,-960.6,919,-968.2,903.3],[13.5,1401.1,439.8,1349,449.9,1343.5,424.7,1394.8,407.8],[11.5,1180.1,1267.5,1174.4,1271.7,1172.6,1268.8,1178.6,1265],[9,1073.5,1191.8,1077.7,1194.8,1075.3,1198.1,1071.1,1195],[6,-1091,-280.1,-1098.8,-279.3,-1099.7,-288.7,-1091.9,-289.5],[5,1246,1025.5,1248.6,1037.3,1241.4,1038.9,1238.7,1027.1],[11,-1157.1,-585,-1172.4,-583.7,-1173.1,-592.6,-1157.8,-593.9],[3,-1024.4,-991.5,-1037.2,-987.8,-1039.6,-996,-1026.8,-999.6],[15,-1306,1126.8,-1302.8,1143.4,-1317.6,1146.3,-1320.9,1129.7],[4.5,-1147.8,-196.4,-1135.6,-197.6,-1134.9,-190.4,-1147.1,-189.2],[3.5,1089.7,1119.7,1073.6,1130.1,1068.8,1122.8,1084.9,1112.5],[7.5,1088.2,-652.7,1091.8,-640,1070.2,-634,1066.6,-646.7],[6.5,-1087,-247.4,-1099.7,-246.8,-1100,-252.8,-1087.3,-253.5],[2.5,-1089.4,1190.2,-1083.3,1168.8,-1076.4,1170.7,-1082.4,1192.2],[17,1376,473.6,1379.2,492,1364.3,494.5,1361.2,476.1],[13,-1342.5,659,-1356.4,663.7,-1359,656,-1345.2,651.2],[2.5,-1057.1,-297.9,-1047.3,-295.8,-1049.2,-287.1,-1059,-289.1],[9,1314,-1211.1,1323.5,-1214.5,1331.2,-1193,1321.7,-1189.6],[8,-1092.8,-506.6,-1104.3,-506.8,-1104.3,-512.6,-1092.7,-512.4],[11.5,-1320.7,-1270.3,-1313.4,-1270,-1313.6,-1264.8,-1320.9,-1265.2],[3.5,1124.1,1293.3,1124.9,1301.8,1121.4,1302.1,1120.6,1293.7],[18,-1363.5,653.7,-1376.9,658.4,-1384.8,636.1,-1371.4,631.4],[6,-1070.4,-434.1,-1078,-433.9,-1078.3,-447.2,-1072.8,-447.3,-1072.7,-438,-1070.4,-438],[7,-1230.1,-117.5,-1221.5,-115.1,-1226.5,-97.1,-1235.3,-99.5],[5,1128.6,1092.8,1130.5,1096.1,1126.2,1098.6,1124.3,1095.3],[17.5,1249.3,702.6,1254.2,708.8,1250.5,711.8,1245.5,705.6],[9,985,1248.6,1002.5,1263.2,998.6,1268.4,974.5,1264.9],[3.5,1303.6,-1119.1,1304.6,-1113.1,1293.8,-1111.2,1292.7,-1117.1],[2.5,-1286.8,629.3,-1283.5,634.9,-1289.1,638.2,-1292.5,632.5],[5.5,-1268.7,-1313.4,-1269.1,-1306.7,-1274.6,-1307,-1274.2,-1313.7],[6.5,-1225.9,-548,-1223.8,-539.1,-1232.7,-536.9,-1234.9,-545.8],[2.5,1066.3,-495.8,1069,-495.9,1071.5,-489.9,1066.6,-489.6],[18.5,1183.2,776,1189.4,783.1,1181.8,789.5,1175.7,782.3],[11,1248.4,1329.8,1243,1329.9,1242.8,1322.6,1248.2,1322.5],[2.5,-1395.6,1078.4,-1393.9,1083,-1399.9,1085.3,-1401.7,1080.6],[19.5,-1359.2,483.3,-1390.1,497.9,-1401,475,-1370.1,460.5],[21,1073.9,1290.9,1075.8,1313.3,1048.6,1315.5,1046.7,1293.2],[4,-979.1,-361.2,-978.7,-366.6,-964.3,-365.3,-964.8,-360],[10.5,-1254.5,-742.1,-1270,-738.7,-1273,-752.5,-1257.6,-755.9],[8,1193.1,1239.6,1183.2,1240.7,1184.2,1234.8,1193.6,1234.3],[11,1229.4,1222.5,1229.5,1238.8,1217.7,1238.9,1217.6,1222.5],[4,266.7,1307.2,270.3,1306.8,270.9,1313.3,267.3,1313.7],[3.5,-4.9,1357.1,.4,1372.3,-11.2,1376.2,-16.5,1361],[4.5,-1018.9,-601.7,-1014.9,-601.6,-1015.5,-587.4,-1019.5,-587.5],[16,1065.7,1211.4,1057.7,1219.8,1042.6,1205.7,1050.5,1197.3],[9,-1323.7,-794.5,-1333.4,-792.3,-1334.4,-796.5,-1324.7,-798.7],[13,968.6,1310.3,969.2,1324.9,960.9,1325.2,960.3,1310.6],[5.5,1150.4,1139.9,1151.9,1144.4,1145.9,1146.4,1144.4,1141.9],[6.5,-1369.1,577.8,-1367.8,581.5,-1373.9,583.7,-1375.2,580],[3,-11.5,990,-4.5,990.8,-5.6,1001.6,-12.6,1000.9],[9.5,545.8,-1357.7,542,-1363.8,550,-1368.8,553.9,-1362.7],[5,895.6,1148,899.2,1150.7,895.8,1155.2,892.3,1152.6],[2.5,1051.5,-382.1,1051.4,-378,1042.4,-378.4,1042.5,-382.5],[2.5,1142.8,-1343.4,1143.2,-1339.8,1139,-1339.3,1138.6,-1342.9],[9.5,-1159.3,-375.1,-1169.8,-374.9,-1169.9,-383.4,-1159.4,-383.5],[10,-1169,-442.2,-1163.2,-441.8,-1163.7,-432.8,-1169.5,-433.1],[13,1314,1104.5,1304.6,1106.2,1300,1080.7,1309.4,1079],[4,1260.8,197.2,1264.5,196.7,1265.1,200.9,1261.4,201.4],[9,-1344.4,-1315.2,-1338.7,-1314.8,-1339,-1307.6,-1344.7,-1307.9],[3.5,237.2,1211.5,244.6,1211.6,244.5,1220.2,237.1,1220],[13,-1173.6,-492.9,-1181.8,-493.2,-1181.6,-498.9,-1173.4,-498.7],[11,-1357.8,1188.7,-1368.9,1190.3,-1370.4,1178.6,-1359.6,1176],[9,1227.6,-962.5,1217.4,-956.9,1213.7,-963.5,1223.8,-969.1],[5,1343,-1221.1,1346.2,-1221.8,1347.1,-1217.3,1343.9,-1216.7],[2.5,44.5,1401.2,36.3,1403.5,33.9,1394.9,42,1392.6],[2.5,922.1,1088.7,930.7,1096.8,928.4,1099.2,919.8,1091.1],[2.5,1018.7,164.5,1002.2,165.2,1001.9,158.1,1018.4,157.3],[5.5,1273.5,-1145,1277.3,-1136.3,1272.8,-1134.4,1269.1,-1143],[5.5,-1162.2,-635.8,-1161.5,-630.4,-1168.9,-629.4,-1169.6,-634.8],[4,107.4,1314.9,102.7,1316.5,101.2,1312.1,95.1,1314.1,93,1307.6,110,1302,110.3,1302.9,112.8,1302,113,1302.8,119.7,1300.6,122.4,1308.7,116.5,1310.7,117.5,1313.8,108.1,1316.8],[14,1099.9,1317.9,1082,1318.9,1081.2,1304.9,1099.1,1303.8],[3.5,960.5,1045.2,965.7,1052.7,962.7,1054.8,957.5,1047.4],[8.5,1395.3,5.7,1378.6,8.1,1376.3,-7.2,1393,-9.6],[9,-1187.8,-731.4,-1186.6,-723.9,-1196.9,-722.2,-1198.2,-729.7],[7,-1069.5,-233.1,-1069,-221.5,-1076,-221.2,-1076.5,-232.8],[3.5,-1052.4,-602.8,-1052,-598.6,-1058.2,-598,-1058.5,-602.3],[2.5,-1392.5,-6.4,-1390.1,-6.3,-1390.3,-1.4,-1392.7,-1.5],[5,241.1,1190.1,242.3,1200.1,234.8,1201,233.6,1191],[7,-1196.4,-490.3,-1195.1,-485.6,-1202,-483.6,-1203.4,-488.3],[7.5,1352.7,-1214.5,1353.7,-1210.3,1348.4,-1209,1347.4,-1213.2],[5.5,-1268,-1329,-1259.2,-1328.6,-1259.6,-1320.9,-1268.4,-1321.3],[3.5,-1388.5,-1314.3,-1383.4,-1312.9,-1384.8,-1308,-1389.9,-1309.4],[7,1175.5,1295.6,1167.8,1302.2,1164.4,1298.2,1172.1,1291.6],[13,1356.3,1100.5,1345,1102.4,1342.2,1085.7,1353.5,1083.8],[3.5,83,1353.3,75.3,1354.9,73.8,1347.3,81.5,1345.8],[4.5,-1011.2,604.2,-1009.7,611.2,-1023.3,614,-1024.8,607],[16.5,1400.2,1205.2,1387.2,1206.1,1386.3,1193.3,1399.3,1192.4],[2.5,1137.1,832.8,1144.7,839.7,1138.6,846.4,1131,839.5],[11.5,1141.4,1336.8,1136.4,1357.3,1125.5,1354.7,1134.9,1334.3],[10.75,1058.3,1330.4,1058.4,1338.8,1051.9,1338.8,1051.8,1330.4],[2.5,1395.6,-1380.6,1396.5,-1375.2,1391.8,-1374.5,1390.9,-1379.8],[5,1295.6,-1143.3,1286,-1141.5,1284.8,-1147.6,1294.4,-1149.4],[5.5,674.8,-1122.3,679.2,-1123.9,681.2,-1118.5,676.8,-1116.9],[8,-1007.8,-515.4,-1014.2,-515.1,-1014.9,-528.4,-1008.5,-528.7],[9.5,-1352.1,688.5,-1361.8,691.9,-1365.1,682.8,-1355.3,679.4],[2.5,120.3,518.2,122.8,524.4,117,526.8,114.5,520.6],[9,-1300.6,-1269.6,-1292.5,-1269.2,-1292.9,-1260.5,-1301,-1260.9],[2.5,-1036.8,-1324.6,-1028.8,-1324.3,-1028.9,-1319.2,-1037,-1319.4],[11,1318.7,1315,1300.8,1315.8,1300.5,1309.9,1318.4,1309],[6,1315.4,942.5,1301.2,946,1297.4,930.9,1304.9,929.1,1306.8,936.4,1313.5,934.7],[10.5,1302.8,-1272.1,1306.2,-1273.2,1308.3,-1267,1304.9,-1265.8],[7,-1375.2,-1137.6,-1385.9,-1137.3,-1386.1,-1149.2,-1375.4,-1149.5],[9,-1111.3,-498.6,-1111.6,-493,-1117.6,-493.4,-1117.3,-499],[8.5,-914.9,1373.3,-910.5,1375,-912.5,1380.4,-917,1378.8],[3.5,73.8,1329.3,63.2,1332.2,61,1324.4,71.5,1321.4],[8,-1094.8,-553.3,-1087.9,-556.3,-1084.6,-548.7,-1091.6,-545.7],[5.5,-1178.1,1361.9,-1191,1367.5,-1196.7,1354.6,-1183.8,1349],[8.5,206.6,1205.7,201.5,1206.5,199.8,1196.3,205.3,1195.5,205.9,1198.9,207.3,1198.6,206.8,1195.2,212.6,1194.3,214.3,1204.5,208.3,1205.4,207.8,1202.1,206.1,1202.4],[2.5,-745.3,-1248.1,-738.3,-1248.6,-736,-1219.2,-743,-1218.7],[6.5,1401.1,-592.5,1385.3,-601.2,1390.9,-611.2,1406.7,-602.5],[2.5,-1211.8,-851.7,-1202.7,-853.1,-1202,-848.5,-1211.1,-847.1],[3.5,-1051.9,-1330.3,-1045.8,-1330.1,-1045.8,-1327.9,-1051.9,-1328.1],[6.5,-1289.4,-732.2,-1288.4,-727.8,-1302.8,-724.5,-1303.9,-729],[6,1077.2,874.5,1078.3,879.7,1082.9,878.8,1087.4,901.5,1064,906.1,1058.5,878.2],[9.5,-1120.9,750.2,-1079.1,725.1,-1063.6,750.7,-1105.4,775.7],[7,-1160.4,-1229.9,-1173.4,-1230.3,-1173,-1243.5,-1160,-1243.1],[4.5,-1244.7,-1315.7,-1239.9,-1316.2,-1239.3,-1309.5,-1244.1,-1309.1],[8.5,-910.9,1350.3,-902.7,1352.5,-905,1360.9,-913.1,1358.7],[10.5,1310.8,1178.2,1294.4,1178.5,1294.3,1173.6,1310.7,1173.3],[3,-996.7,-1363.7,-994.9,-1357.1,-999.4,-1355.9,-1001.2,-1362.5],[10,-1209.5,-733.9,-1207.4,-728.1,-1213.8,-725.8,-1215.9,-731.5],[12,1302,1343,1301.5,1334.7,1319,1333.6,1319.5,1341.9],[3,933.3,1055.5,923.9,1062.6,915.9,1052.1,925.4,1045],[2.5,-1092.8,1199.8,-1084.2,1202.9,-1087.5,1212.1,-1085.8,1212.8,-1088.6,1220.5,-1098.9,1216.8],[2.5,-805.8,-1392.2,-782.5,-1365.8,-787.5,-1361.4,-810.8,-1387.8],[3.5,911,1101.2,919.6,1109.5,917.1,1112.1,908.5,1103.8],[11,-1110.1,-697.7,-1107.8,-681.6,-1125.1,-679.2,-1127.4,-695.3],[6.5,1002.1,-899.4,997.7,-896.6,994.1,-902.2,998.5,-905],[5,990.8,1129.8,1003.7,1144.4,999.3,1148.2,986.4,1133.7],[8,-1287.9,-1289.3,-1276.7,-1288.7,-1276.9,-1285.1,-1288.1,-1285.7],[3.5,-1386.2,-1317.3,-1382.5,-1316.5,-1383.2,-1313.3,-1386.9,-1314.1],[10,-1152.6,-716.8,-1160.7,-715.1,-1163.1,-727.2,-1155,-728.8],[4,26.3,1309.3,22.2,1300.1,39.1,1292.8,43.1,1302],[7.5,-1354.4,-981.6,-1351.8,-969.3,-1359.4,-967.8,-1362,-980],[8,1203,-1028.9,1188,-1024.2,1185.5,-1032,1200.5,-1036.8],[3,748.4,-1179.9,749,-1168,733.8,-1167.2,733.1,-1179.1],[2.5,-1365.7,-619.7,-1365.5,-615.4,-1429.8,-612.9,-1430,-617.2],[5,190.9,1386.8,194.1,1386.2,194.9,1390.6,191.7,1391.2],[9.5,1308.7,-986.5,1305.3,-984.6,1298.2,-997.1,1301.6,-999],[2.5,1088.4,-344.9,1094,-337.1,1086,-331.3,1083.8,-334.4,1082.1,-333.2,1080.6,-335.4,1082.2,-336.6,1080.4,-339.1],[15.5,1389.4,-1394.6,1370.6,-1389.5,1369.1,-1395,1387.8,-1400.1],[2.5,-931.5,827.4,-929.6,829.8,-934.9,834,-936.8,831.5],[2.5,1383.5,-578.6,1385.5,-574.1,1376.7,-570.2,1374.7,-574.7],[12.5,1308.3,1028.6,1299,1030.4,1296.3,1016,1305.6,1014.2],[5.5,-1019.4,637.6,-1009.3,636.9,-1008,655.3,-1018.1,656],[7.5,-1087.7,-255.6,-1096.9,-255.1,-1097.1,-259.4,-1087.9,-259.9],[2.5,1061,988.8,1063.6,988,1065.4,993.6,1062.8,994.5],[2.5,-1308.5,1275.2,-1316.8,1275.4,-1317,1264,-1308.8,1263.9],[17.5,1102.1,1328.3,1102.2,1343.8,1094,1343.8,1093.9,1328.4],[6.5,41.2,1290.7,32.3,1294.2,26.9,1280.8,35.8,1277.3],[10.5,-1101.6,-665.9,-1108.9,-666,-1108.8,-676.3,-1101.5,-676.2],[2.5,-636.8,-1290.2,-630.8,-1290.3,-630.7,-1287.4,-636.7,-1287.2],[3,-57.6,1366,-54.2,1377.4,-66.4,1381,-69.8,1369.7],[2.5,.3,456.3,4.8,456.4,4.8,459.4,.3,459.3],[10.5,1034.9,1344.3,1018.7,1345.2,1018,1331.8,1034.2,1330.9],[13,-1242.5,1085.7,-1240.2,1103.3,-1250.7,1104.7,-1253,1087.1],[2.5,-1,1303.5,-4.6,1304.6,-7,1297.1,-3.4,1296],[2.5,-998,-871.3,-994.6,-872.2,-990.3,-855.1,-993.7,-854.2],[2.5,630.9,-1148.7,650.5,-1118.2,638.8,-1110.6,620.4,-1139.3,622.3,-1140.5,621.1,-1142.4],[20,-1374.1,-236.4,-1397.9,-230.7,-1401.6,-245.9,-1377.8,-251.7],[5.5,-1191.1,-641,-1188.9,-632.4,-1196.1,-630.5,-1198.3,-639.1],[7,-1296.2,-1242.1,-1284.3,-1241.5,-1284.7,-1233.7,-1296.6,-1234.3],[3,-1004.5,-498.4,-1016.7,-499.1,-1016.1,-508.5,-1003.9,-507.7],[20.5,436.7,-1386.2,413.5,-1379.7,411.1,-1388.1,414.9,-1389.1,413.8,-1393,417.4,-1394.1,416.6,-1397.1,419.3,-1397.9,418.3,-1401.4,422.7,-1402.6,421.5,-1407.1,430.1,-1409.5],[10.5,1296.2,1345.8,1290,1346,1289.9,1341.2,1296.1,1341],[4,1224.5,-781.8,1220.4,-781,1219.5,-785.3,1223.5,-786.2],[13,1179.8,1098.1,1178.1,1090.2,1189.3,1087.8,1191,1095.8],[6,-1164.1,-1247.3,-1175.9,-1247,-1176,-1253.1,-1164.3,-1253.3],[4,-1079.5,-373.3,-1067.8,-372.4,-1068.3,-366.1,-1080,-366.9],[11,-1111.1,-542.5,-1104.7,-543.8,-1104,-540.6,-1102,-541.1,-1101.1,-536.9,-1109.5,-535.1],[12,1215.9,-1062.4,1221,-1063.4,1222.3,-1056.4,1217.2,-1055.5],[2.5,1166.4,871.9,1174.3,873.2,1173.2,880.1,1165.2,878.8],[6,-1319.5,-1280.3,-1313.8,-1280,-1314,-1277.2,-1319.7,-1277.4],[6,-1254.2,-226,-1252.1,-220.7,-1259.4,-217.7,-1261.5,-223.1],[2.5,930.7,1077.6,934.2,1081.4,929.8,1085.6,926.1,1081.8],[4.5,1241.8,-925.1,1245,-919.3,1223,-907.1,1218.3,-915.7,1237.4,-926.2,1238.9,-923.5],[2.5,524.2,1105.2,527.9,1104.5,528.5,1107.7,524.8,1108.4],[19,1357.2,989.9,1347.3,991.6,1345.2,979.7,1355.1,978],[5,-1351.7,-1371.2,-1351.1,-1366.7,-1359,-1365.7,-1359.5,-1370.2],[2.5,-149.9,967.3,-121.5,968.8,-121.8,974.5,-150.2,973],[8,-1320.4,-1277.3,-1313.1,-1277,-1313.4,-1270,-1320.7,-1270.3],[4.5,230.4,1377.6,222.7,1379.5,221.8,1375.7,229.5,1373.8],[8,-1319.8,-933,-1334.9,-929.5,-1336.5,-936.5,-1321.4,-940],[10.5,1401.7,1167.5,1402.1,1172.2,1392,1173,1391.6,1168.2],[12.5,-1245.3,-618.5,-1249.5,-617.9,-1251,-628.2,-1246.7,-628.8],[4.5,936.1,1063.6,940.9,1070,937,1072.9,932.2,1066.5],[7,-1359,-1360.8,-1353.3,-1357.3,-1356.9,-1351.6,-1362.5,-1355],[3,1149.4,-1030.1,1153.5,-1032.2,1163,-1013.5,1158.9,-1011.5],[7.5,1378.9,-1219,1380.8,-1214.8,1375.4,-1212.4,1373.5,-1216.7],[4,54.4,1390,56.1,1398,45,1400.2,43.3,1392.2],[15.5,1339.9,1084.1,1342.4,1102.1,1332.9,1103.4,1330.4,1085.4],[11,1163.6,1279.7,1156.4,1285,1153.5,1281.1,1160.7,1275.8],[3,1062.2,-559.1,1063.2,-555.3,1059,-554.2,1058,-558],[2.5,-88.7,1350,-86.5,1355.3,-91.6,1357.4,-93.7,1352],[5.5,-1256.7,-1294.6,-1250.3,-1295.1,-1249.1,-1282.4,-1255.6,-1281.9],[2.5,-832,-1330.1,-830.5,-1325.9,-833.5,-1324.8,-835,-1329],[5,-1343.1,-1369.3,-1341.5,-1366.6,-1348.5,-1362.4,-1350.1,-1365],[7.5,-1358.5,-927.4,-1355.8,-914.7,-1362.4,-913.3,-1363.4,-917.9,-1367,-917.1,-1368.7,-925.2],[3.5,-1191.5,-379.4,-1198.4,-379.1,-1198.6,-384.9,-1191.7,-385.1],[2.5,-1026.2,-952,-1038,-948.6,-1040.2,-956.2,-1028.4,-959.6],[3,988,-637.5,982.5,-635.6,978.5,-646.8,984,-648.7],[2.5,-1226.2,-966,-1235.6,-966.3,-1235.4,-972.2,-1226,-972],[2.5,-404,1382.7,-398.2,1382.9,-398.3,1386,-404.1,1385.9],[2.5,703.6,-1185.4,707.9,-1188.2,721.7,-1166.9,717.4,-1164.1],[7.5,-1293.9,616.2,-1301.4,619.7,-1306.4,609.3,-1298.9,605.8],[9.5,1368,-1294.4,1369.1,-1290.4,1363.2,-1288.7,1362.1,-1292.7],[9,-1350.9,-1197.7,-1360.5,-1197.5,-1360.6,-1207.4,-1351,-1207.5],[9,-1304.4,-960.5,-1310.3,-959.1,-1311.7,-965.4,-1328.3,-961.7,-1329.3,-966.5,-1307,-971.6],[5,1321,-757.6,1312.7,-755.7,1310.1,-767.1,1318.5,-768.9],[5,-1034.5,649.5,-1025,650.3,-1025.6,656.6,-1035,655.7],[9.5,1344,-1277.2,1348.3,-1263.7,1343.6,-1262.2,1339.3,-1275.7],[4,-903.7,1092.5,-897.4,1098.1,-901.5,1102.6,-907.8,1097],[10,1261.6,983,1260.3,971.6,1269.2,970.6,1270.5,982],[6,-1372.8,-418.2,-1367.8,-418.9,-1366.2,-406.9,-1371.2,-406.2],[2.5,-1016.9,-975.7,-1013.7,-976.8,-1011.2,-969,-1014.4,-968],[40,-1356.2,-293.6,-1366.4,-293.7,-1373.8,-341.8,-1358.2,-342.7,-1357,-324.2,-1354.8,-324.4],[11.5,-1208.3,-441.9,-1199.3,-441.4,-1200,-427.6,-1209,-428.1],[6.5,235.1,1328.3,235.4,1330.6,229.9,1331.3,229.7,1329],[2.5,1260.5,-758.5,1185.9,-742.4,1182.4,-757.9,1257.1,-774.1],[9.5,-1367.1,-1253.4,-1355.6,-1253.5,-1355.5,-1247.3,-1367,-1247.2],[4.5,1098.4,-474,1086.4,-470,1085.3,-473.4,1097.3,-477.4],[8,970.2,1080.8,977.3,1087.2,974.7,1090.1,967.5,1083.7],[4.5,-1098.9,-536,-1097.9,-529.9,-1101.2,-529.4,-1100.5,-525.1,-1112.3,-523.1,-1114,-533.5],[2.5,-1148.6,-1279.3,-1145.5,-1279.2,-1145.7,-1270.8,-1148.8,-1270.9],[13,1020.9,1247.4,1006.7,1263,988.6,1246.8,1002.7,1231.2],[5,1030.1,-514.2,1018.6,-507.4,1012.5,-517.5,1023.9,-524.4],[3.5,1282.4,-1142.8,1283.8,-1139.8,1277.5,-1137.1,1276.2,-1140.1],[8.5,247.1,1306,232.6,1307.6,231.7,1299.8,246.2,1298.2],[6.5,1018.9,1101.4,1023.4,1107.2,1018.7,1110.9,1014.2,1105.1],[10,-1094,-549.3,-1090.8,-542.3,-1100.3,-538,-1103.4,-545],[3.5,1406.8,250.6,1396.8,253.4,1391.4,234.8,1401.4,231.9],[6.5,1389,-1378.8,1390,-1374.8,1376.6,-1371.5,1375.6,-1375.5],[6.5,-1275.9,-629.2,-1273.3,-620.6,-1279.9,-618.6,-1282.6,-627.2],[12,1093,1239.2,1088.2,1233.6,1102.8,1221.6,1106.4,1228],[9.5,-1225.2,-413.6,-1216.5,-413.1,-1216.8,-408.6,-1225.5,-409.1],[10.5,1365.1,718.3,1354.5,722.9,1349.2,710.7,1359.8,706.2],[10.5,-1183.9,-747.7,-1183.5,-745.6,-1190.3,-744.3,-1190.6,-746.4],[11,1014.9,1350.2,1015.8,1365.5,1002.8,1366.2,1001.9,1351],[2.5,-972,-1314.3,-970.6,-1308.5,-973.8,-1307.8,-975.1,-1313.6],[2.5,974.2,1020.6,978.4,1018.7,983,1029,978.9,1030.9],[2.5,1395.4,1286.3,1403.5,1286,1404,1299.2,1395.9,1299.6],[8.5,-936.1,1372.7,-938.1,1379.2,-950,1375.6,-948,1369.1],[2.5,1026.1,-617.9,1027.8,-614.7,1023.6,-612.5,1021.9,-615.7],[3.5,1045.5,-554.8,1043.2,-558.8,1049.4,-562.5,1051.8,-558.6],[11,-1120.8,-239.3,-1116.1,-239.8,-1114.8,-227.1,-1119.5,-226.6],[7.5,1269.2,-944.2,1277,-932.7,1268.8,-927.3,1261.1,-938.8],[11.5,-1287.1,-871.5,-1302.3,-868.1,-1304,-875.3,-1288.8,-878.8],[21.5,948.9,1224.2,972,1247.8,961.8,1257.7,938.6,1234],[8.5,1365,-1284.6,1366.8,-1279.8,1361.7,-1277.8,1359.8,-1282.6],[2.5,1268,-417.7,1261.9,-418,1262.2,-423.4,1268.3,-423],[4,1005.4,-742.2,1008.1,-737.2,999.9,-732.9,997.2,-737.8],[2.5,-853.2,1068,-850.3,1072.9,-855.4,1075.9,-858.2,1071],[11.5,-1114.7,-710.5,-1113.8,-704.1,-1123.1,-702.9,-1124,-709.3],[16.5,1394.9,523.6,1383.2,525,1380.3,501.5,1392,500.1],[8,1378.2,-282.3,1382.6,-266.7,1375.4,-266.8,1371.5,-280.4],[2.5,72.6,1183.3,60.6,1187.5,59.1,1183.1,71.1,1179],[14,-1149,902.8,-1144.3,920.2,-1155.7,923.2,-1160.4,905.8],[6.5,1262,-928.8,1265.7,-922.5,1267.9,-923.7,1268.9,-922,1260.1,-916.9,1255.4,-925],[7.5,1181.3,-1004.9,1183.7,-1000.1,1175.9,-996.2,1173.5,-1000.9],[22,-1332.4,-406.7,-1347.6,-404.9,-1350.7,-429.6,-1335.4,-431.4],[2.5,1276.1,88,1280.9,86.8,1283.1,95.7,1278.3,96.9],[6,-1295.4,-1246.6,-1284.6,-1246.1,-1284.7,-1242,-1295.6,-1242.5],[6,951.4,1129.1,956.6,1138.6,953,1140.6,947.8,1131.1],[7.5,1037.6,-961.7,1045.7,-947.7,1040.7,-944.8,1032.6,-958.8],[6,-1164.7,1047.6,-1183.9,1044.3,-1181.3,1029.4,-1162.1,1032.7],[9,-1132.3,-469.9,-1146.9,-468.4,-1147.6,-475.4,-1133,-476.9],[9.5,-1165.1,-264.9,-1160.5,-265.4,-1160,-260.6,-1158.1,-260.8,-1157.7,-256.1,-1164.1,-255.4],[4.5,-1194.6,-591.2,-1184.5,-592.7,-1183.4,-585,-1193.5,-583.5],[5.5,1321.8,-1264,1323.3,-1259.5,1318.7,-1258,1317.2,-1262.5],[5.5,-1178.1,-208.3,-1186.1,-208.1,-1186.3,-214.8,-1178.3,-215.1],[2.5,-1257.5,-254.8,-1254,-254.3,-1254.7,-249.6,-1258.1,-250],[6,1056.5,-453.8,1042,-445.1,1031.2,-462.8,1045.7,-471.5],[10.5,-1276.5,-676.4,-1293.7,-672.6,-1296.1,-683.4,-1278.8,-687.2],[20,-1387.7,-262.1,-1400.8,-257.2,-1405.4,-269.2,-1392.3,-274.1],[2.5,-761,1181.8,-757.8,1189.4,-760.3,1190.5,-763.6,1182.9],[6,217.4,1322.9,222.4,1322.3,224,1335.9,219,1336.5],[4,-1085,-300.2,-1082.4,-300,-1082.8,-294.6,-1085.3,-294.8],[2.5,-964.1,-328,-961.6,-356.9,-958.1,-356.6,-960.6,-327.7],[6,705.2,-1203.4,714.2,-1202.5,713.6,-1195.9,704.6,-1196.8],[2.5,20.6,1243.8,22.1,1246,4.2,1258.4,2.6,1256.1],[13,1337.8,1272.4,1321.7,1273.7,1321.3,1268.6,1337.5,1267.4],[5,923,1121.4,926.7,1124.9,922.2,1129.6,918.5,1126.1],[16.5,1230.9,-1043.3,1232.3,-1037.5,1220.6,-1034.7,1219.3,-1040.5],[2.5,1228.2,87.9,1230.3,92.4,1226.3,94.3,1224.2,89.8],[2.5,43.6,1197.5,45.8,1203.7,37.1,1206.7,34.9,1200.5],[2.5,-1109.9,-177.2,-1110.6,-182.8,-1103.2,-183.7,-1102.5,-178.1],[6,-1174.9,1379.7,-1168,1394.4,-1175.9,1398,-1182.8,1383.4],[3,-1377.9,-1381.5,-1381.2,-1370.8,-1389.4,-1373.8,-1386.5,-1384.1],[14.5,-971.8,1369,-966.9,1370.5,-969.3,1378.3,-974.2,1376.8],[7,-1323.7,-868.7,-1333.7,-866.5,-1334.7,-871,-1324.7,-873.2],[5,1062.4,969.8,1071.1,967,1083,1004.9,1074.3,1007.7],[8.5,-1366.9,-1336.5,-1360,-1331.4,-1362.8,-1327.7,-1369.7,-1332.8],[15,-1340.2,575.6,-1351.7,581.5,-1359.3,566.8,-1347.9,560.9],[10,1196,1287.4,1190,1292.2,1187.5,1289.2,1193.6,1284.4],[2.5,1235.7,-307.7,1233.7,-308.7,1235.4,-312,1236.3,-311.6,1237,-313.1,1241.5,-310.8,1237.6,-302.9,1234.1,-304.6],[2.5,721.3,-963.9,723.4,-959.5,719.4,-957.5,717.2,-962],[7.5,187.9,1382,192.8,1378.5,195.8,1382.7,190.9,1386.2],[20,1074.3,1329.6,1074.6,1344.9,1066.1,1345.1,1065.8,1329.8],[7.5,-1297.9,-302.9,-1280.9,-289.9,-1287.2,-281.7,-1289.6,-283.5,-1288.7,-284.7,-1303.3,-295.9],[9,-1088.4,-626.3,-1093.5,-626.6,-1093.8,-631.7,-1081.6,-631.1,-1083.5,-621.2,-1088.7,-621.5],[6,6,1292.8,11.2,1302.7,6,1305.3,.9,1295.4],[14.5,-1142.6,1093.2,-1147.5,1112.1,-1157.9,1109.5,-1153,1090.6],[2.5,1252.8,870.8,1256.5,870,1257.4,874.4,1253.8,875.2],[3,1346.8,-920.5,1350.7,-920.9,1351.1,-916.6,1353.5,-916.9,1354,-912.4,1347.7,-911.8],[10.5,-1275.8,-918.6,-1273.4,-909.3,-1288.3,-905.5,-1290.7,-914.8],[5.5,-1100,-368,-1081.2,-367.2,-1081.8,-356.4,-1100.5,-357.2],[6.5,-33.5,1318.2,-32.1,1321.1,-38.8,1324.3,-40.2,1321.4],[16,1240.1,-1132.2,1236,-1130.4,1229.1,-1145.5,1233.3,-1147.3],[3,-1139.8,-216.5,-1139.3,-211.8,-1149.3,-210.8,-1149.8,-215.5],[4.5,1384.5,-558.5,1389.5,-555.3,1380.1,-540.6,1375.1,-543.7],[3,-60.2,1353.1,-59.2,1357.5,-65.5,1359.1,-66.6,1354.7],[3.5,1022,1002,1025.4,1010.3,1019.9,1012.5,1016.6,1004.2],[5.5,968.2,1040.5,971.7,1046.2,967.7,1048.6,964.2,1042.8],[10,1292.2,-1272.3,1296.9,-1273.8,1300.5,-1265.3,1295.1,-1263.5],[7,481,1107.3,483.8,1121.7,458.3,1126.5,455.6,1112.1],[2.5,1386,80.1,1386.7,85,1372.1,87,1371.4,82.2],[6.5,-1275.4,-1312.3,-1275.9,-1303.6,-1280,-1303.8,-1279.7,-1308.5,-1278.2,-1308.5,-1278,-1312.5],[9,-991.4,-544.1,-1006.3,-544.4,-1006.1,-552.8,-991.3,-552.5],[2.5,-991.6,-1365.1,-989.8,-1358.5,-994.9,-1357.1,-996.7,-1363.7],[10,985.6,1375,986.8,1392.3,961.4,1393.9,960.2,1376.7],[9,1074.5,-992.9,1079.2,-995.3,1090.6,-972.5,1085.9,-970.2],[5,243.4,1291.3,230,1293.1,229.2,1286.5,242.6,1284.8],[2.5,-140.3,1381.1,-135.9,1385.8,-138.9,1388.5,-143.2,1383.8],[12,-1335,-1203.8,-1347.7,-1203.8,-1347.7,-1214.3,-1335,-1214.3],[7,234.1,1319,239,1318.4,239.9,1326.1,234.9,1326.7],[2.5,994.8,-465.5,988,-475.1,991,-477.3,997.9,-467.6],[4,957.4,1047.9,962,1054.5,958.2,1057.1,953.6,1050.5],[2.5,-1403.1,-206.4,-1397.4,-207.4,-1394.2,-189.6,-1399.9,-188.6],[5.5,-1059.8,-386.2,-1047.2,-386,-1047.4,-377.8,-1059.9,-378],[8.5,882.6,1156.2,907.2,1180.5,901.9,1185.7,877.4,1161.4],[2.5,-1312.2,1236,-1309.8,1248.6,-1313.7,1249.4,-1312.8,1254.2,-1318.8,1255.3,-1322.2,1237.9],[7,1296.2,-865.7,1300.4,-867.4,1302.1,-863.2,1297.8,-861.5],[7,-1191.2,-1250.3,-1191,-1242.5,-1205.8,-1242.1,-1206,-1249.9],[2.5,-965.3,-287.2,-959.8,-286.7,-960.5,-279,-966,-279.5],[16,-1031.2,-700.9,-1048.9,-698.2,-1050.3,-707.6,-1032.6,-710.2],[4,-1372.9,1145.9,-1371.5,1151.4,-1385.6,1155.1,-1387,1149.5],[4.5,1096.7,-478.8,1086.7,-474.6,1083.5,-481.9,1093.5,-486.1],[6,-1197.3,1207.1,-1189.8,1212.8,-1193.2,1217.2,-1200.7,1211.6],[2.5,-1234.2,-739.4,-1247.5,-736,-1249.5,-744,-1236.2,-747.3],[4.5,1158.6,1142.1,1159.7,1148.6,1154,1149.6,1152.9,1143.1],[7,-1229.2,-465.2,-1227.8,-458.9,-1242.5,-455.5,-1244,-461.8],[5.5,1233.2,913.8,1235.6,921.4,1232.1,922.5,1229.8,914.9],[2.5,1290.2,-391.2,1294,-388.1,1289.1,-382.3,1285.3,-385.5],[9.5,-1319.2,-270.2,-1331.4,-258.5,-1346.3,-273.8,-1334.1,-285.6],[2.5,-896.1,-722.3,-890.4,-722.9,-888,-699.1,-893.7,-698.5],[4.5,-1201.7,-696.3,-1196.4,-697.6,-1195.5,-693.8,-1200.8,-692.6],[2.5,1052.8,-468.7,1056.2,-469,1057,-461.1,1053,-465.9],[4.5,47.9,1302.6,43.3,1293.5,58.6,1285.8,63.2,1294.8],[4.5,-1186.9,-357.7,-1182.1,-357.4,-1183,-345.4,-1187.9,-345.8],[10.5,1014.1,1266.4,1015.5,1281.1,1004.4,1282.2,1003,1267.5],[6,-1005.4,-479.7,-1017.8,-480.6,-1016.6,-497.1,-1004.3,-496.2],[11.5,-1062.6,-681,-1077,-680.2,-1077.4,-686.5,-1063,-687.4],[2.5,1040.7,-943.6,1043.4,-938.6,1029.8,-931.1,1027,-936.1],[25.5,-1424.6,449.3,-1399.4,437.4,-1401.3,433.3,-1386.3,426.2,-1372.9,454.2,-1413.2,473.1],[4,695.8,-1133.7,692,-1138.2,708,-1151.6,711.9,-1147.1],[2.5,1049,-513.8,1041.5,-508.9,1039.3,-512.2,1046.8,-517.1],[7,-1095.1,-530.5,-1091.1,-531.9,-1089.1,-526.4,-1093.1,-525],[4,1262.3,231.1,1266.9,230.8,1267.9,246.6,1261,247,1260.6,241.5,1263,241.4],[16.5,-1036.6,-684.2,-1035.6,-677,-1040.5,-676.3,-1041.5,-683.5],[7.5,-1081.3,-357.6,-1076.4,-357.1,-1077.4,-347.2,-1082.3,-347.7],[2.5,-1135.7,1121.6,-1140.7,1139,-1149,1136.7,-1144.1,1119.2],[2.5,1359,-521.8,1364.6,-519.3,1363,-515.7,1357.4,-518.2],[7.5,-1230.9,-1358.2,-1248.6,-1358.7,-1248.2,-1373.2,-1230.5,-1372.6],[2.5,-1350.1,-641.8,-1347.1,-641.7,-1347.3,-636.3,-1350.3,-636.4],[2.5,-1037.7,-1026,-1057.8,-1020.1,-1062.5,-1035.8,-1042.3,-1041.7],[13,1251,-195.8,1265,-144.4,1242.2,-138.2,1228.2,-189.6],[2.5,1038.5,1021.9,1044.2,1030.9,1036.3,1035.9,1030.6,1026.9],[3,1129.6,1112.3,1130.4,1117.5,1126.4,1118.1,1125.6,1113],[6.5,1028.6,1115,1032.1,1119.4,1026.3,1124,1022.8,1119.6],[16.5,1090,1344.9,1091,1358.2,1082.8,1358.8,1081.8,1345.5],[2.5,1091.1,-729.4,1076.8,-723,1074.9,-727,1089.3,-733.4],[12.5,1214.7,1291.1,1207.3,1291.4,1206.8,1278,1214.2,1277.7],[3,79.8,1041.2,81.9,1047.2,68.3,1051.9,66.2,1046],[11.5,-1169.5,-1341,-1159.8,-1340.6,-1160,-1335.2,-1169.7,-1335.6],[2.5,-1301.4,128.1,-1297.9,128.9,-1298.7,132.4,-1302.2,131.6],[12,964.4,1354.9,964.9,1370.1,956.7,1370.3,956.2,1355.1],[2.5,1208.9,729.6,1203.3,734.4,1200.1,730.7,1205.7,725.9],[3.5,1048.1,159.5,1058.7,158,1060.1,167.3,1053.3,168.3,1052.4,162.6,1048.7,163.1],[12,1301.9,1172.2,1294,1172.7,1293.7,1167.3,1301.6,1166.9],[7.5,-1145.8,-801.1,-1143.2,-787.5,-1155.7,-785.1,-1158.3,-798.7],[2.5,1367.7,-397.4,1372,-395,1368.8,-389.3,1364.5,-391.7],[27,1294.9,650.8,1301.3,655.7,1299.2,658.4,1292.8,653.5],[3.5,1051.6,-549.3,1047.4,-554.1,1053.5,-559.3,1057.6,-554.5],[6,1403.1,652,1403.4,655.5,1394.4,656.1,1394.2,652.6],[2.5,-130.3,1374,-126.8,1380.9,-134.9,1384.9,-138.4,1378],[12,-1237.4,-830.9,-1234.1,-831.7,-1231.9,-821.9,-1235.2,-821.2],[15,1240.2,987.7,1231.7,988.6,1230.6,979.2,1239.1,978.3],[2.5,342.7,999.2,338.2,1000.1,336.6,992.2,341.1,991.3],[5.5,-1253.3,-1327.1,-1246.3,-1327.4,-1245.8,-1317.3,-1250.1,-1317.1,-1250.5,-1324.6,-1253.2,-1324.4],[3,1075.2,-777.8,1065.8,-793.4,1073.9,-798.3,1083.3,-782.6],[2.5,269.7,831.3,271.4,835.6,266.5,837.5,264.9,833.2],[4,-1163.3,-1209.8,-1177,-1210.1,-1176.7,-1220,-1142.7,-1219.1,-1142.9,-1209.2,-1161.4,-1209.7,-1161.3,-1213.2,-1163.2,-1213.3],[5,1248.3,909,1251.8,920.2,1240,923.9,1236.5,912.6],[8,511.2,-1365.9,513,-1359.9,508,-1358.5,506.3,-1364.5],[8,1166.3,1281.1,1169.5,1286.3,1162.2,1290.8,1159,1285.7],[3.5,931.6,1099.8,934.6,1103.1,932,1105.5,928.9,1102.2],[6.5,154.8,1380,162.8,1409.2,138.9,1415.7,130.9,1386.5],[5.5,-1301.6,-672.4,-1303.3,-680.6,-1299,-681.4,-1297.3,-673.2],[4.5,943.2,1135.1,952,1141.4,949,1145.6,940.2,1139.4],[2.5,1168.3,-756.6,1169.4,-751.6,1158.4,-749.2,1157.3,-754.1],[4,-1110.6,-476.6,-1104.7,-477,-1104.5,-473,-1110.3,-472.6],[4,-1377.3,-1355,-1384.1,-1346.3,-1390.3,-1351,-1383.5,-1359.8],[9.5,-1102.9,-346.4,-1093.4,-345.7,-1094,-337.1,-1103.5,-337.8],[2.5,-1158,-1282.9,-1158.2,-1290.1,-1151.2,-1290.3,-1150.9,-1283.1],[4.5,1335.6,-1238.8,1348,-1242.5,1350.9,-1233.2,1338.5,-1229.4],[11,520.4,-1339.3,512.9,-1351.7,527.4,-1360.3,534.9,-1347.9],[2.5,1212.1,15.4,1220.3,17.9,1219.2,21.4,1211.1,18.9],[18,-1365.8,-207.3,-1360.9,-182.9,-1384.7,-178.2,-1389.6,-202.7],[9.5,-1052,-505.9,-1053.8,-483.5,-1066.3,-484.6,-1064.5,-506.9],[8,-1361.1,-931.8,-1364.7,-947.1,-1346.2,-950.7,-1342.1,-936.2],[6.5,1355.2,-733.9,1342.7,-728.8,1337.8,-740.9,1350.3,-745.9],[5.5,-1039.7,-479.9,-1052.1,-480.7,-1050.5,-505.9,-1038.1,-505.1],[7,-1048.9,-473.1,-1041.8,-472.7,-1042.5,-461.3,-1049.6,-461.8],[12.5,1343.4,-1295.4,1346.4,-1285.5,1342.7,-1284.4,1339.8,-1294.4],[6.5,1116.1,258.1,1112.3,276.9,1098.1,274.1,1101.9,255.3],[5,1199,930.6,1200.8,936.2,1194.7,938.1,1193,932.6],[2.5,1009.3,-614.9,1010.4,-610.2,999,-607.4,997.9,-612.1],[16,1400,1096.1,1386.3,1098.3,1382.3,1073.6,1395.9,1071.4],[19.5,1082.2,1250.4,1083.2,1272.2,1062.1,1273.1,1061.2,1251.3],[8.5,1386.5,-1230.6,1389.3,-1222.5,1384.2,-1220.8,1381.5,-1228.9],[5,-1018,-508.4,-1018.3,-500.9,-1028.9,-501.3,-1028.7,-508.8],[6,-1073.1,-301.1,-1068.4,-300.8,-1069.1,-291.2,-1073.8,-291.5],[6.5,1357.7,1155.6,1361.5,1155.2,1362.3,1163,1358.6,1163.4],[10,-1199.8,-934.5,-1214.1,-930.5,-1216.3,-938.3,-1202,-942.3],[6,-1308,-701.2,-1297.1,-703.3,-1296.3,-699.3,-1307.2,-697.2],[2.5,1134.4,115.3,1138.1,114.2,1140.2,121.3,1136.6,122.4],[4.5,-1061.2,-356.3,-1065.5,-347,-1074.3,-351.1,-1069.9,-360.4],[2.5,-747.4,1172.2,-744.7,1178,-755.9,1183.1,-758.6,1177.3],[5.5,-1174.9,861.5,-1163.6,870.9,-1169,877.4,-1180.3,868],[5,-1166.6,-472.9,-1166.3,-479.7,-1151.3,-479.1,-1151.6,-472.3],[6,142.3,1358.2,143.9,1367.8,138.2,1368.8,136.6,1359.2],[2.5,1250,-76.7,1250.4,-73.3,1244,-72.5,1243.5,-75.9],[7,-1120.9,-1354.5,-1136.7,-1354.4,-1136.7,-1359.3,-1121,-1359.5],[6,1205.6,-1230.7,1207.7,-1224.4,1197.3,-1221,1195.3,-1227.3],[2.5,-1084.3,1138,-1091.5,1157.4,-1094.3,1156.4,-1087,1137],[6,-1171.4,1106,-1175.5,1127,-1186.6,1124.9,-1182.5,1103.9],[29.5,1303.3,649.3,1300.5,653.6,1294.7,649.9,1297.5,645.6],[9.5,-1195.1,-508.2,-1193.9,-503.2,-1200.6,-501.7,-1201.8,-506.7],[13,1211.1,1176.7,1215.5,1177.6,1213.7,1186,1209.3,1185],[6.5,-1254,-572.4,-1271.6,-569.2,-1272.8,-575.9,-1255.2,-579.1],[5,-933.3,1125,-929.4,1122.6,-923.8,1131.9,-927.8,1134.3],[6.5,1363.7,-1301.5,1364.8,-1297.5,1354.6,-1294.5,1353.4,-1298.4],[2.5,-3.5,1347.2,-3.2,1338.2,7.3,1338.5,7,1347.6],[6,962.7,1071.7,966.2,1074.9,951.5,1091.2,948,1088],[2.5,-1296.7,1032.5,-1296.2,1036.2,-1317.5,1039.5,-1318.1,1035.8],[6.5,-1278,-1312.5,-1278.2,-1308.5,-1281.9,-1308.6,-1281.7,-1312.6],[8.5,-1177.6,-701.6,-1176.3,-691.5,-1184.1,-690.5,-1185.3,-700.7],[3,1023.2,-585.9,1021.3,-588.2,1012.4,-581.4,1009.6,-585,1012.8,-587.5,1011.9,-588.6,1021.3,-594.8,1023.3,-592.2,1027.8,-595.8,1030.9,-591.9],[14,1313.7,1219.9,1296.1,1220.6,1295.8,1214.3,1313.4,1213.5],[16,1209.6,984.3,1208.5,976.4,1224.1,974.3,1225.1,982.2],[14,-1285.1,-1390.3,-1290,-1396.1,-1277.2,-1406.9,-1272.2,-1401],[15,-1099.6,-680.6,-1096.5,-680.9,-1096,-676.6,-1099.1,-676.3],[5,1304.5,-730.5,1301.9,-739.4,1307.2,-740.9,1308.4,-736.7,1321.5,-740.5,1324.3,-731.1,1311.1,-727.3,1309.8,-732],[10.5,1377,-1226.4,1379.5,-1218.4,1374.2,-1216.7,1371.7,-1224.7],[7.5,1269.5,-1273.2,1274.1,-1260.6,1269.2,-1258.9,1264.7,-1271.5],[13,-1291.1,-770.7,-1285.8,-771.5,-1285.3,-768,-1290.6,-767.3],[9,-1135.8,-237.1,-1135.4,-230.2,-1146.2,-229.5,-1146.6,-236.4],[3,-1146.8,-423.7,-1148.2,-417.8,-1155.4,-419.6,-1154,-425.4],[13.5,986.6,1352,987.4,1366.7,976.1,1367.3,975.3,1352.5],[9,-1192.2,-654.6,-1208,-650.4,-1214,-672.4,-1198.2,-676.6],[2.5,88.4,1187.3,91,1186.7,92.3,1191.4,89.7,1192],[2.5,1066.5,-603.4,1069.1,-596.2,1061.2,-593.4,1060.5,-595.7,1063.7,-596.8,1061.9,-601.8],[4.25,1340.2,582.6,1330.4,604.2,1325.6,602,1335.5,580.5],[14.5,-1222.7,1042.4,-1224.6,1052,-1247.6,1047.6,-1245.7,1038],[9,-1300.3,-927.8,-1296.8,-914.2,-1312.9,-910.1,-1316.4,-923.7],[3,1047.3,-493.2,1042.7,-489.9,1039.6,-494.3,1044.1,-497.5],[5,1376,-726.2,1364.2,-721.2,1360.6,-729.8,1372.5,-734.7],[5.5,-1303.5,371.6,-1298.5,372,-1299.3,381.8,-1304.3,381.4],[6,1073.8,1154.1,1078.3,1160.1,1070.4,1166.1,1065.9,1160.1],[14,-1070.8,-679.7,-1066.8,-680.2,-1066,-673.9,-1070.1,-673.4],[6,-1275.1,-1315.9,-1281.1,-1316,-1281.1,-1318.5,-1279.4,-1318.5,-1279.3,-1322.5,-1275.1,-1322.4],[2.5,-1371.8,389,-1378.3,390.6,-1381,380.1,-1374.5,378.5],[2.5,1257.6,-324.3,1261.9,-322.4,1259.7,-317.4,1255.4,-319.4],[2.5,1076,-469.2,1079,-469.6,1079.4,-466.1,1076.4,-465.8],[3,-1281.7,-1258.3,-1276.1,-1258.5,-1275.9,-1253.6,-1281.5,-1253.4],[2.5,274.2,1158.9,275.3,1167.8,263.7,1169.2,263.3,1165.8,266.9,1165.4,266.3,1159.9],[8.5,-1327.8,689,-1343.7,695.5,-1347,687.5,-1331.1,681],[17,-1258.8,1220.4,-1255.5,1242,-1272.8,1244.6,-1276.1,1223],[2.5,1214,31.3,1217.7,32.1,1217,34.9,1213.4,34.1],[10,1271.9,1322.8,1267.1,1323.3,1266.2,1313.9,1271,1313.4],[3.5,78.3,1333.1,81.8,1343.7,73.3,1346.5,69.8,1335.8],[2.5,-898.5,-612.6,-896.4,-599.8,-916.5,-596.6,-918.6,-609.3],[12.5,-1192.6,-332.2,-1187.6,-332.5,-1186.8,-320.2,-1191.8,-319.9],[13,1376.2,-1031.5,1341.3,-1017.6,1325.4,-1056.8,1360.2,-1070.8],[5,1348.7,-1255,1361.1,-1258.7,1364.4,-1247.9,1352,-1244.2],[2.5,1316.3,-215,1316.7,-214.3,1319.5,-215.8,1321.5,-212.2,1317,-209.8,1314.7,-214.1],[7,-1220.4,-795.6,-1229.7,-793.1,-1231.4,-799.4,-1222.1,-801.9],[9,1383.9,-767.2,1373.4,-765.4,1370.5,-781.6,1381.1,-783.5],[7.5,-1187.5,-364.7,-1181.8,-364.3,-1182.1,-359.7,-1187.9,-360.1],[8.5,-973.8,1377.5,-969,1378.8,-972.2,1390.1,-977,1388.8],[2.5,965.6,-704.3,968.6,-699.2,959.8,-694.1,956.8,-699.2],[2.5,-1009,-943.9,-1014.6,-940.3,-1015.9,-942.2,-1010.3,-945.9],[2.5,405.4,1332.2,409.4,1371.4,411.1,1371.3,411.3,1373.3,393.1,1375.2,388.9,1333.9],[7.5,-1098.8,-529.4,-1095.1,-529.8,-1094.5,-524.2,-1098.2,-523.8],[8,1336.5,-972.8,1329.8,-968.9,1318.5,-988.5,1325.2,-992.3],[6.5,1284,-1200.8,1286.1,-1193.9,1281.8,-1192.6,1279.7,-1199.4],[15,1394.2,291.3,1386.6,293.3,1384.2,284.7,1391.8,282.7],[10,1080.9,1372.6,1081.5,1387,1066,1387.7,1065.3,1373.3],[5,1143.1,1131,1144.8,1136.7,1139.5,1138.3,1137.7,1132.6],[8.5,-1203.5,-322.7,-1200.6,-322.6,-1200.8,-318.8,-1203.8,-319],[19,-1356.1,597.5,-1374.8,605.9,-1378.9,596.9,-1360.2,588.5],[2.5,-1278.6,-1253.3,-1275.4,-1253,-1275.9,-1247.8,-1279.1,-1248.1],[11,1260.8,-993.3,1247,-985.3,1235.4,-1005.1,1249.2,-1013],[19,587.8,-1383.2,567,-1372,561.3,-1384.5,580.9,-1395.1],[10.5,-1257.8,-959.1,-1257,-954.2,-1266.1,-952.7,-1266.9,-957.5],[5,-1136.1,-594.5,-1135.2,-582.8,-1138.5,-582.6,-1138,-576.1,-1155,-574.8,-1156.4,-593],[12,-1161.2,1187.5,-1148.2,1196.1,-1153.5,1204.1,-1166.5,1195.5],[7.5,860.7,1216.5,873.1,1225.3,871.4,1227.5,858.6,1219.2],[13.5,1279.5,1140,1289.1,1139.4,1290,1152.7,1280.3,1153.3],[16,-1166.1,-818.1,-1164.5,-807.3,-1176.7,-805.5,-1178.2,-816.3],[11,505.2,-1333.6,493.4,-1347.8,499.3,-1352.6,511.1,-1338.4],[10,1281.6,1369.4,1281.2,1362.5,1297,1361.6,1297.4,1368.5],[4.5,1272.5,-568.5,1274,-559.9,1252.2,-555.9,1250.6,-564.5],[9,1312.8,1195.9,1313,1202.5,1295.1,1203.1,1294.9,1196.5],[2.5,1328.1,-442,1332.2,-439.7,1330,-435.9,1326,-438.3],[2.5,338.9,896.8,340.2,889.1,347.2,890.3,345.8,898],[14.5,1374.8,-236.8,1372.3,-251.7,1373.7,-252,1373.5,-252.8,1383.8,-254.5,1384.3,-251.4,1390.1,-252.4,1390,-253.1,1388.3,-252.9,1388,-254.4,1389.7,-254.7,1389.6,-255.4,1397.7,-256.8,1397.9,-256,1399.6,-256.3,1400.3,-252.6,1403.5,-253.1,1402.7,-257.6,1410.8,-259,1411.2,-256.8,1416,-257.6,1415.7,-259.8,1423.9,-261.1,1424.9,-255.4,1426.5,-255.7,1427.6,-249.2,1426,-248.9,1426.8,-244.2,1418.2,-242.8,1417.8,-244.9,1412.8,-244.1,1413.2,-241.9,1405.2,-240.6,1404.5,-245,1401.4,-244.5,1402,-240.8,1400.3,-240.6,1400.5,-239.8,1391.8,-238.4,1391.6,-239.2,1390.2,-239,1389.8,-241.2,1391.3,-241.5,1391,-242.8,1385.3,-241.9,1386,-237.4,1376.2,-235.8,1376,-237],[5,113.6,1277.6,87.7,1288.5,82.9,1277.3,108.8,1266.4],[7.5,1290.9,-1002.2,1294.1,-995.7,1286.9,-992.1,1283.7,-998.7],[8.5,1308.5,-186.1,1310.1,-182.2,1306.4,-180.7,1304.9,-184.7],[4,-1120.4,-1253.2,-1121,-1260.1,-1080.8,-1264.5,-1080.2,-1257.1],[3.5,-1288.7,-1349.4,-1282.7,-1349.1,-1282.9,-1344.7,-1288.9,-1345],[30.5,1204.1,-874.3,1211,-878.7,1213.4,-874.9,1215.6,-876.2,1217.6,-873.1,1219.7,-874.5,1218.3,-876.6,1220,-877.6,1217.2,-882,1224.2,-886.3,1238.5,-864,1231.4,-859.4,1228.7,-863.7,1226.7,-862.4,1225.4,-864.5,1221.5,-862,1217.5,-868.2,1214.6,-866.5,1222.3,-854.6,1215.3,-850.2,1212.8,-854,1207,-850.3,1209.4,-846.6,1201.7,-841.7,1198,-847.3,1198.7,-847.8,1187.9,-864.6,1196,-869.7,1198.5,-865.9,1199.9,-866.8,1202.5,-862.9,1208.9,-866.9],[10.5,-1234.4,-612.9,-1232.7,-604.6,-1241.3,-602.9,-1243,-611.3],[2.5,-1041.3,-1014.7,-1038.8,-1015.2,-1037.6,-1008.9,-1040.1,-1008.5],[2.5,-1234.2,1370.6,-1232.5,1374.4,-1237.8,1376.7,-1239.5,1372.9],[13.5,1166,974.7,1171.8,973.8,1174.6,990.9,1168.8,991.8],[3,10.8,1369,6.1,1352,13.2,1350.1,17.9,1367],[6,-1131.3,-350.8,-1138.2,-350.6,-1138.5,-362,-1131.6,-362.2],[17.5,-1361.9,661.8,-1373.4,665.9,-1375.2,661,-1363.7,656.9],[15,675,-1139.5,639.2,-1195.8,644.8,-1199.3,642.2,-1203.5,648.1,-1207.1,651.1,-1202.4,667.6,-1212.7,664.5,-1217.4,670.7,-1221.3,673.1,-1217.4,680.1,-1221.8,716,-1165.2],[4,-1285.2,-82,-1282,-81.5,-1282.9,-76.2,-1286.1,-76.8],[9.5,-1019.3,-548.1,-1012.5,-548.4,-1012.3,-543.9,-1019.1,-543.6],[2.5,1012.5,938.7,1014.1,944,1003.2,947.4,1001.5,942.1],[3.5,1286.8,-767,1275.3,-778.1,1279.4,-782.2,1290.9,-771.2],[12,-1009.4,1351.9,-1016.2,1351.9,-1016.2,1340.3,-1009.4,1340.3],[7,-1289.8,-717.5,-1303,-714.1,-1305.1,-722.5,-1291.9,-725.8],[2.5,1320.1,167.6,1313.6,170,1309.3,158.5,1315.8,156.1],[10,1177.5,1300.4,1173.4,1303.5,1171.7,1301.3,1175.8,1298.2],[2.5,1092.9,1191.1,1101.3,1202.2,1094.4,1207.3,1086,1196.2],[3.5,494.5,1067.7,500.3,1066.6,509.5,1116.6,503.7,1117.7],[2.5,-431.4,1375.9,-425.4,1376.5,-425.7,1379.1,-431.7,1378.5],[2.5,1125.6,1113,1126.5,1119,1119.5,1120.1,1118.5,1114.1],[13.5,1044.2,-775.8,1051.6,-762.1,1043.2,-757.7,1035.9,-771.3],[4.5,1193.2,1016.9,1194.5,1025,1185,1026.6,1183.6,1018.5],[2.5,1253.2,-866.9,1249.4,-871.9,1262.4,-881.7,1266.2,-876.8],[6.5,276.3,1193.5,269.1,1194.2,268.3,1186.8,275.5,1186],[4,-1180.8,1212.4,-1182.5,1216.8,-1185.4,1215.6,-1183.7,1211.2],[2.5,1142.2,-564.8,1121.5,-560.2,1115,-588.8,1147.8,-596.1,1149,-590.8,1130.7,-586.7,1132,-581,1144.2,-583.7,1145.5,-578,1139.5,-576.7],[3.5,1247.7,-908.6,1257.9,-917.5,1269.3,-904.4,1259,-895.6],[10,1229.6,-1018.9,1226,-1028.7,1234,-1031.5,1237.5,-1021.7],[12,994.6,1292.7,996,1308.1,987.7,1308.8,986.4,1293.4],[3,1140.5,1110.2,1143.8,1110.5,1143.5,1114.9,1140.3,1112.2],[5,-1076.1,-380.3,-1068.8,-379.9,-1069.2,-372.6,-1076.5,-372.9],[10.5,-1227.4,1244,-1235,1251.5,-1241,1245.6,-1233.4,1238],[13.5,-1191.7,-1354,-1192,-1336.4,-1210.5,-1336.8,-1210.1,-1354.3],[8.5,1311.8,-877.1,1297.6,-869.4,1295,-874.2,1309.2,-881.9],[3,1345.1,-946.7,1349.7,-947.2,1350.7,-938.5,1346.2,-938],[7,-1168.6,-628.8,-1166.8,-629,-1166.1,-623,-1167.9,-622.8],[2.5,-1121.8,-713.2,-1118.1,-713.9,-1117.5,-710.5,-1121.2,-709.8],[5,1322.9,-1013.9,1314.5,-1009.2,1309.5,-1017.9,1317.9,-1022.6],[10,1229,1239.7,1229.3,1247.5,1218.8,1247.9,1218.5,1240.1],[7,-1186.6,-715.7,-1182.6,-716.4,-1181.3,-709.5,-1185.3,-708.8],[10,1219,-1020.5,1209.6,-1017.8,1203.6,-1038.5,1213,-1041.2],[2.5,1097.2,-318.1,1099.3,-320.2,1103.4,-316,1101.2,-313.9],[2.5,-1067.6,-212.7,-1063.3,-212.7,-1063.4,-208.5,-1067.6,-208.6],[2.5,-1079,-223.7,-1077.9,-212.3,-1081.5,-212,-1082.6,-223.3],[4,1261.9,227.6,1262.5,240.1,1253.8,240.3,1253.3,228],[4,1353.7,-7.6,1362,16,1351.8,19.4,1343.6,-4.1],[3.5,-1189.7,-1220.2,-1189.7,-1228,-1184.5,-1228,-1184.5,-1220.2],[5,-1152,-441.8,-1142.7,-441.2,-1143.1,-433.6,-1152.5,-434.2],[3.5,302.9,725.5,305.9,735.3,296.4,738.3,293.3,728.5],[5,1034.2,972.5,1056.3,1008.2,1041.3,1017.3,1019.2,981.7],[5,-1306.2,-357.9,-1322.7,-358.8,-1324.1,-375.8,-1303.3,-377.2],[7,281.5,1222.7,274.1,1223.2,273.6,1216.2,281,1215.7],[3,-897.6,-668.8,-903.4,-668.4,-903.9,-674.8,-898.1,-675.2],[11,-1262.5,-782.7,-1279.5,-777.8,-1282.5,-787.9,-1265.4,-792.8],[12,1381.8,-624.8,1390.3,-624.3,1389.8,-616.6,1381.3,-617.1],[3,985.1,1032.2,987.7,1038.3,980.9,1041.3,978.3,1035.2],[2.5,-628.7,1327.1,-619.6,1328.4,-620.4,1333.7,-629.5,1332.4],[2.5,-1033,-1020.4,-1032.4,-1017.3,-1039,-1016,-1039.6,-1019.2],[2.5,-1196.3,949.1,-1200.1,959.7,-1216.3,953.9,-1212.4,943.3],[2.5,927.9,1088.7,933.2,1093.9,930.7,1096.4,925.4,1091.1],[8.5,1210.9,921.1,1214.3,931.9,1207.3,934.1,1203.8,923.3],[3.5,1032.6,-508.4,1020.8,-500.9,1017.8,-505.6,1029.6,-513.1],[15,1108.9,-1010.1,1113.8,-1012.5,1125,-989.8,1120.1,-987.4],[2.5,-1174.1,-200.8,-1170.5,-198.1,-1178.3,-187.7,-1175.8,-185.8,-1183.6,-175.3,-1186.2,-177.1,-1179.5,-186.1,-1181.2,-187.4,-1174.3,-196.8,-1176.1,-198.1],[9,-1125.9,-653.7,-1138,-652.5,-1140,-671.7,-1127.8,-672.9],[4,1135.2,1110.6,1136.9,1112.5,1133,1116.1,1131.2,1114.1],[7,217.3,1225.9,222.9,1224.7,223.8,1228.6,218.1,1229.8],[9.5,-1385.9,-1138.6,-1394.5,-1138.4,-1394.9,-1156.4,-1386.3,-1156.6],[4.5,-1032.8,-378.2,-1028.3,-354.1,-1048.4,-350.4,-1052.9,-374.5],[8,-942.4,1389.2,-935.1,1392.2,-936.6,1395.6,-943.9,1392.6],[4,-1080.7,-276.3,-1075.6,-276.7,-1074.7,-265.6,-1079.8,-265.2],[6.5,1382.8,-398.4,1371.8,-402.6,1377.5,-417.7,1388.6,-413.6],[2.5,442.4,1371,441.9,1361.2,450.4,1360.8,450.9,1370.5],[8.5,-938.7,764.5,-957.4,734.7,-944,726.4,-925.3,756.3],[5.25,-1082.6,-294.9,-1077.8,-295.4,-1075.9,-276.3,-1080.7,-275.8],[11,1144.1,1318.4,1153.2,1322,1152.5,1324,1143.4,1320.3],[10,1182.1,1009.7,1183.6,1018.5,1175.9,1019.8,1174.4,1011],[13,1317.4,1295.3,1299.7,1296.7,1299.2,1290.9,1316.9,1289.5],[11.5,-1088.6,-669.6,-1085.6,-669.5,-1085.7,-663.1,-1088.7,-663.1],[3.5,-1384.9,-1305.6,-1375.8,-1301.3,-1378.3,-1296.1,-1387.4,-1300.4],[6.5,1123.4,1285.8,1124.1,1293.3,1115.1,1294.2,1114.4,1286.7],[19,-1049.3,-1318,-1041.4,-1317.7,-1041.9,-1303.6,-1049.9,-1303.9],[11.5,1360.9,1320.3,1345.5,1320.8,1345.2,1309,1360.5,1308.5],[13,1208.1,1304.4,1201,1304.6,1200.7,1297.5,1207.8,1297.2],[3.5,386.9,1333.5,395.2,1416,379.1,1417.7,370.7,1335.1],[6,-1099.8,-1354.3,-1119.9,-1354.2,-1119.9,-1359.7,-1099.8,-1359.8],[15,-1352.2,-244.6,-1370.3,-240.6,-1372.3,-249.6,-1354.3,-253.6],[11,1083.7,-1023.3,1090.2,-1012.8,1083.5,-1008.8,1077,-1019.3],[10,1246.1,1085.4,1235.8,1087,1234.6,1079.4,1244.9,1077.8],[4.75,1385.4,-567.2,1390.9,-564.5,1389.2,-561.2,1383.8,-563.9],[2.5,1139.8,209.5,1139.7,207.2,1147.5,206.9,1147.6,209.2],[11.5,1153.9,-773,1150,-770.7,1140.2,-786.9,1154,-795.2,1153,-796.9,1157.3,-799.5,1157.9,-798.4,1163.4,-801.8,1166.2,-797.2,1167.4,-797.9,1172,-790.4,1170.8,-789.7,1174.7,-783.4,1164.4,-777.2,1162.7,-780,1153.2,-774.2],[6,-1129.6,-383.4,-1129,-376.3,-1132.5,-375.9,-1132.8,-378.8,-1133.5,-378.8,-1133.2,-375.9,-1138,-375.4,-1138.7,-382.5],[5.5,1267.8,236.9,1271.3,236.9,1271.4,244.8,1268,244.9],[4.5,-1193.9,-715.3,-1189.5,-715.7,-1189.1,-711.7,-1193.5,-711.3],[4,1213.9,90,1214.3,92.9,1210.8,93.4,1210.4,90.5],[6,-1169.3,-826.1,-1180.1,-824.9,-1180.9,-831.9,-1170.2,-833.2],[15.5,-1311.2,-884.5,-1309.3,-876.4,-1317,-874.6,-1318.9,-882.7],[17,1334.1,1146.2,1318.9,1147.6,1316.2,1118.5,1331.4,1117.1],[33,-1270.1,-227.3,-1303.9,-206.6,-1319,-230.9,-1285.3,-251.6],[6.5,-1136.8,-299.9,-1135.3,-290.4,-1141.4,-289.4,-1142.9,-298.9],[4,-1242.9,-961.5,-1242.4,-958.5,-1249.5,-957.4,-1250,-960.4],[2.5,76.1,1094.9,77.3,1098.3,70.7,1100.7,69.5,1097.2],[2.5,-652.3,-1250.3,-643.4,-1250.7,-643.1,-1243.5,-652,-1243.1],[2.5,-1396,1070.3,-1389.6,1078.8,-1394.2,1082.3,-1400.6,1073.7],[2.5,1347.4,-284.4,1347.7,-282.1,1345.8,-278.1,1343.7,-277.9,1343,-283.8],[14,1396.4,1224.4,1384.5,1225.2,1383.4,1209.5,1395.3,1208.7],[3,1079.5,-414.2,1073.5,-410.7,1070.7,-415.6,1076.6,-419],[11.5,1245.5,1077.5,1233.5,1079,1232.2,1069.7,1244.2,1068.1],[8,1360.6,-762.9,1350.5,-760.8,1347.2,-776.5,1357.3,-778.6],[5,930.9,1110.1,928.6,1112.5,923.8,1108.3,926,1105.8],[24,896.5,-753.9,907.6,-760.3,917.2,-743.8,906.1,-737.4],[12.5,-1366.8,575.9,-1383.4,581.1,-1386.6,571,-1370,565.8],[16.5,1076.4,-763.4,1061,-753.8,1047.3,-775.4,1062.8,-785],[8,-1361.8,-1157.8,-1372.3,-1157.7,-1372.4,-1167.9,-1361.8,-1168],[10,-1227.2,-573.8,-1221.4,-549.3,-1234.2,-546.6,-1243.3,-570.8],[8,1325.4,-947.5,1329.2,-940.6,1326.6,-939.2,1322.8,-946.2],[11,1064.2,1331,1064.5,1343,1059.3,1343.1,1059,1331.1],[5,1362.5,-955.9,1349.4,-953.2,1346.4,-967.6,1359.6,-970.2],[13,974.9,1353.7,975.7,1370.4,966.6,1370.8,965.8,1354.1],[2.5,870.9,1196.6,880.5,1204.9,877.2,1208.7,867.6,1200.4],[11,1247.5,1096,1237.3,1097.7,1235.6,1087.7,1245.8,1086],[9,993.5,1349.5,985.9,1350.1,984.5,1333.7,992.1,1333],[6,-1147.3,-433.6,-1144.1,-433.4,-1144.5,-426.1,-1147.8,-426.3],[4,-1052.6,-348.3,-1045.3,-347,-1045.7,-345,-1048,-345.4,-1049,-339.8,-1046.7,-339.4,-1048.2,-330.8,-1055.5,-332.1],[9.5,-1136.6,881.6,-1130.9,898.8,-1143.5,902.9,-1149.2,885.8],[15,1315.4,1267.2,1299,1267.8,1298.8,1261.2,1315.1,1260.7],[2.5,-835.7,-1365.6,-826,-1335.9,-832.3,-1333.8,-842,-1363.5],[2.5,1294.8,-295.9,1299.5,-295.6,1299.1,-289.8,1294.4,-290.1],[17,-1301,-433.6,-1326,-431.1,-1327.3,-444.1,-1302.2,-446.5],[6,-1107,-234.3,-1106.4,-227.9,-1112.6,-227.3,-1113.2,-233.7],[3,300.1,1250.5,315.7,1250.1,316,1259.8,300.3,1260.2],[2.5,-1036.1,-1330.6,-1032.1,-1330.3,-1032.5,-1324.9,-1036.5,-1325.2],[7,136.2,1359,137.5,1367.8,130.5,1368.8,129.2,1360],[3.5,-1367.4,104.2,-1368.7,108.7,-1375.3,106.8,-1374,102.3],[5.5,-1213.9,-397.7,-1213.4,-390.5,-1226.7,-389.6,-1227.2,-396.8],[4,1085,-494.1,1080.3,-490.6,1077,-495.2,1075.9,-494.4,1073,-498.3,1078.8,-502.5],[12,1185.1,1078.1,1176.5,1079.6,1174.9,1070.6,1183.6,1069.1],[8.5,-1242.2,-802.5,-1241.2,-798.1,-1256.2,-794.8,-1257.2,-799.2],[3,-1304.3,1350,-1298.9,1348.6,-1297,1356.3,-1302.3,1357.7],[11.5,1399,766.2,1382.8,768.2,1380.9,753.4,1397.2,751.4],[2.5,-450.4,1359.6,-435.4,1364.2,-438.7,1374.8,-453.7,1370.2],[2.5,1217.9,1327.8,1218.2,1340.9,1211,1341.1,1210.7,1328],[6,-1324.2,560.7,-1321.3,567.2,-1327.1,569.7,-1330,563.2],[2.5,1058.8,-458.3,1061.3,-459.2,1063.2,-454.3,1060.7,-453.4],[5.5,-1073.2,-422.3,-1073.1,-410.3,-1088.4,-410.1,-1088.5,-422.2],[11.5,1210,1357.8,1204.8,1367.3,1198.8,1364,1203.9,1354.5],[6,-1197.9,-471.1,-1196.9,-466.7,-1211.5,-463.3,-1212.5,-467.7],[6,933.5,1109.3,937.5,1113.1,934.8,1116,930.7,1112.2],[11,1406.6,-675.1,1395.5,-647,1384.2,-651.5,1395.3,-679.5],[10.5,1296.7,1329.2,1288.4,1329.7,1288.2,1326.5,1296.5,1326],[10.5,1332,-926.5,1335,-917.5,1327.5,-915,1324.5,-924],[10.5,1398.4,808.6,1389,814,1383,803.7,1392.4,798.3],[13,-1330.8,-1257.2,-1323.2,-1256.9,-1323.6,-1247.6,-1331.2,-1247.9],[2.5,1386.5,198.9,1378.8,202.5,1376.3,197.1,1384,193.5],[10.5,1342.6,1158,1343.5,1172.5,1335.8,1173,1335,1158.4],[11,-1313.3,-1233.8,-1323.5,-1233.6,-1323.6,-1238.7,-1313.4,-1238.9],[3.5,-1388.6,1088.9,-1383.5,1087.7,-1379.6,1103.8,-1384.7,1105],[7,-1086.9,-327.5,-1087.8,-321.9,-1096.9,-323.3,-1096,-329],[5.5,-1014,-611.2,-1014.2,-617.5,-992,-618.1,-991.8,-611.8],[2.5,-971.6,-322.9,-964.5,-326.1,-961.2,-325.8,-964.6,-287.2,-967.9,-287.5],[10.5,-1377.6,-1073.7,-1376.8,-1056,-1384.9,-1055.7,-1385.7,-1073.4],[18.5,1056.4,1253.9,1057.9,1275,1044.3,1275.9,1042.8,1254.8],[9,-1295.1,-735.5,-1308.4,-731.7,-1310.8,-739.9,-1297.5,-743.7],[4.5,-1358.2,-1365.7,-1349.8,-1359.4,-1351.9,-1356.7,-1360.2,-1362.9],[6.5,1389.2,-289.5,1380.5,-287.3,1378,-296.9,1386.7,-299.1],[5,-1314.5,-267.6,-1307.9,-258.2,-1321.4,-248.8,-1328,-258.3],[12,281.6,1372.7,284.7,1390.8,272.1,1392.9,269,1374.8],[10,-1105.6,-1376.9,-1098.3,-1376.7,-1098.6,-1370.1,-1105.8,-1370.3],[7.5,-1326.7,-854.3,-1324.8,-844.7,-1335.8,-842.6,-1337.6,-852.2],[13.5,-1295.6,-838,-1311.4,-834.8,-1313.3,-844,-1297.5,-847.2],[3,1188,214.5,1187,209.6,1192.2,208.5,1193.2,213.4],[25,-968,1332.2,-996.7,1406.1,-1007.4,1402.2,-1007.1,1303.6,-968.3,1304],[3,1245.5,225.3,1243.2,212.6,1249,211.5,1251.3,224.2],[2.5,1072.9,-358.3,1057.7,-347.6,1051.4,-356.4,1066.6,-367.1],[16.5,-1360.1,669.2,-1373,673.4,-1374.8,667.9,-1362,663.6],[5,1269.8,167.8,1272.4,180.3,1256.2,183.6,1253.6,171.1],[6,-1125.5,-436.5,-1114.9,-437.1,-1114.5,-430,-1121.2,-429.6,-1121,-427.1,-1125,-426.8],[12,-1281.6,1312.8,-1271.5,1328.2,-1281.2,1334.5,-1291.3,1319],[9.5,1123.1,1233.1,1126.9,1243.7,1119.4,1246.4,1115.6,1235.8],[2.5,1193.5,-1248.2,1190.5,-1252.2,1193.3,-1254.3,1196.4,-1250.4],[8,-1259.1,-692.5,-1273.2,-688.7,-1275.5,-696.9,-1261.4,-700.7],[2.5,903.1,1080.4,911.4,1088.7,906.5,1093.4,898.2,1085.1],[9.5,1237.4,1290.6,1237.8,1298.6,1229.1,1299.1,1228.6,1291.1],[23,-1329.6,-354.9,-1351.6,-353.7,-1353.3,-381.7,-1331.2,-382.9],[8,1246.4,1002.3,1254.4,1001.7,1254.8,1007.9,1246.9,1008.5],[6.5,916.5,-845,930.7,-858.6,948.6,-840.1,934.4,-826.5],[2.5,-121.1,1350.8,-119.6,1352.8,-135.1,1364.6,-136.7,1362.5],[6,-1206.2,-376.4,-1196.6,-377,-1196.2,-369.9,-1205.8,-369.4],[13.5,1287.4,1194.5,1270.2,1194.9,1269.9,1183,1287.1,1182.5],[10,1162.3,1372,1149.8,1370.1,1153,1349.4,1165.5,1351.3],[12,1312.5,1208.5,1295.5,1209,1295.3,1205.1,1312.4,1204.6],[13.5,1109.1,-1009.5,1112.9,-1001.9,1105.4,-998.1,1101.6,-1005.7],[20.5,-1083.2,1330.8,-1074.7,1405.1,-1092.8,1407.1,-1101.3,1332.8],[11.5,-1068.8,-496.3,-1075.6,-497.1,-1074.2,-507.4,-1067.5,-506.4],[2.5,1285.7,164.3,1290,186.9,1275.6,189.6,1271.3,167],[7,-1381.1,379.6,-1388.9,381.7,-1391.3,372.9,-1383.5,370.9],[9,-1343.2,-962.6,-1341.6,-954.7,-1353.7,-952.2,-1355.3,-960.2],[11,1201.2,-385.8,1158.4,-373.8,1144.7,-422.1,1187.5,-434.1],[3,1387.8,198.6,1392.1,198,1392.9,204.2,1388.6,204.7],[10,-1168.1,-319.8,-1164.5,-320.1,-1163.4,-307.6,-1167.1,-307.3],[16.5,-1247.8,1057.4,-1224.1,1063.9,-1227.2,1074.7,-1250.8,1068.2],[20,1233,946.2,1234.8,955.7,1227.1,957.2,1225.2,947.7],[2.5,1383.8,-520.7,1387.5,-518.3,1383.8,-512.6,1380.1,-515],[10.5,-1209.5,-1389.2,-1217.1,-1389.1,-1217.3,-1395.5,-1209.6,-1395.6],[2.5,148.7,378.8,151.4,379,151,384.4,148.3,384.2],[5,-1299.7,-1224,-1288.8,-1223.5,-1289.2,-1214.2,-1300.1,-1214.7],[9.5,-1216,-1273,-1215.6,-1265.2,-1225.8,-1264.7,-1226.3,-1272.4],[12.5,-1168,-758.3,-1166.2,-748.7,-1176.4,-746.9,-1178.2,-756.4],[14,1386,1013,1367.2,1016.8,1364.5,1003.5,1383.3,999.7],[7.5,1356.1,-1226.5,1360.5,-1227.3,1362.2,-1218.5,1357.8,-1217.6],[6,-1338.6,-1339.4,-1337.2,-1337.1,-1342.7,-1333.7,-1344.2,-1336],[5.5,1335.7,181.4,1326.1,185.9,1322.9,179,1332.5,174.6],[2.5,1128.5,1174.1,1120.6,1176.4,1118.6,1169.5,1126.5,1167.2],[12,-1318.9,-789,-1317.2,-781.7,-1330,-778.6,-1331.8,-785.9],[6.5,1219,-986.4,1222.5,-980.3,1211.3,-974,1207.8,-980.2],[6,44.8,1105.1,24.3,1063.4,32.7,1059.3,53.3,1101],[7.5,906.2,1158.2,918.6,1169.9,913.7,1175,901.3,1163.4],[3,1048.6,-721,1049.1,-715.8,1042.2,-715.2,1041.8,-720.4],[3.5,-152.1,1397,-153.1,1392.3,-146.5,1390.8,-145.4,1395.5],[9,-1169.4,-343.4,-1166.1,-343.3,-1166.6,-333.9,-1169.9,-334.1],[12.5,-1130.2,-714.9,-1140.5,-713.4,-1141.2,-717.5,-1130.8,-719],[5.5,1242.8,1269,1242.8,1279.4,1234.2,1279.4,1234.2,1269],[6.5,-1247.6,-559.7,-1244.3,-546.4,-1261.8,-542.1,-1265.1,-555.4],[11,-1318.8,-1331.7,-1311.2,-1331.3,-1311.5,-1324.1,-1307.2,-1323.9,-1307.7,-1315.1,-1319.6,-1315.7],[8.5,1162.5,937.6,1165.5,947.5,1159.2,949.4,1156.2,939.6],[3,989.9,-601.8,985.4,-598.2,981.7,-601.2,987.6,-605.7],[2.5,1012.9,-340.9,1018.3,-342.6,1021.9,-331.6,1016.4,-329.9],[11,1248.6,-1044.8,1240.5,-1041.7,1237.8,-1048.7,1245.8,-1051.8],[12,-1234,-512.5,-1252.9,-507.3,-1255.1,-515.5,-1236.3,-520.6],[6,-1210.8,-608.7,-1209.4,-596.3,-1216.8,-595.5,-1218.1,-607.9],[2.5,-85.3,481.1,-88.7,481.2,-89,473.9,-85.6,473.7],[4,1359.5,-795.5,1364,-796.5,1366.6,-785.1,1362.1,-784.1],[8.5,-1315.9,-919,-1332.1,-914.8,-1335.7,-928.1,-1319.4,-932.4],[4,-12.1,1106.2,-.9,1119.5,-11.2,1128.2,-22.4,1114.9],[6,-1206.4,-415.5,-1195.7,-416.1,-1195.2,-408.4,-1205.9,-407.8],[9,1070.6,1193.2,1075,1199.1,1067.8,1204.5,1063.3,1198.7],[10,-1305,-960.1,-1302.9,-950.4,-1313.9,-948,-1316,-957.8],[5.5,-1096.5,-401.9,-1085.6,-401.4,-1085.8,-396.7,-1081.2,-396.5,-1081.5,-390.5,-1097,-391.2],[17,956.1,1321.2,939.6,1321.3,939.6,1309.1,956,1309],[7,-1236,-1325.7,-1236.4,-1317.2,-1240.5,-1317.4,-1240,-1326],[8.5,1305,-193.8,1321.1,-203,1334.3,-179.8,1318.2,-170.6],[2.5,1366.7,538.4,1373.3,537.5,1374.4,546.4,1367.8,547.2],[3,1049.5,-563.4,1040.8,-558.5,1037.5,-562,1047.2,-567.4],[3,-1041.3,832.1,-1035.1,826.7,-1032.3,829.9,-1038.5,835.3],[6.5,43.5,1263.9,31.5,1269.4,27.5,1260.8,39.6,1255.3],[9.5,1295.5,1319.4,1287.5,1319.7,1287.3,1315,1295.3,1314.7],[10,1245.8,1154.5,1247.5,1163,1239,1164.7,1237.2,1156.2],[6,-1067.4,-365.9,-1064,-365.4,-1064.9,-359.9,-1068.3,-360.4],[11,-1318.4,-1222.3,-1313.8,-1222.2,-1314.1,-1214.2,-1318.7,-1214.4],[2.5,-50.2,1379.2,-49.2,1385.8,-54,1386.5,-55,1379.9],[9,-1081.1,-597.7,-1076.4,-598.1,-1075.3,-583.1,-1080,-582.8],[8.5,-1152.1,-1246.2,-1161.1,-1245.9,-1161.5,-1260.3,-1152.5,-1260.5],[4,-1280.3,-1338.6,-1274.1,-1338.8,-1274,-1334.2,-1280.2,-1334],[7.5,1375,870.2,1335.3,882.8,1331.5,871,1371.2,858.4],[5,-1347.5,-1353.4,-1341.9,-1349.2,-1343.2,-1347.4,-1348.9,-1351.6],[49,-1367,1238.7,-1385.5,1241.3,-1388.2,1222.4,-1369.7,1219.8],[3.5,-1252.5,-1333.5,-1268.2,-1334,-1267.6,-1350.2,-1252,-1349.6],[7.5,-1319.8,639.7,-1317.4,646.3,-1322.4,648.1,-1324.9,641.5],[2.5,-1015.4,-367.1,-1008,-366.3,-1008.2,-363.5,-1015.7,-364.3],[2.5,-1058,-931.9,-1057,-928.4,-1060.2,-927.5,-1059.1,-923.5,-1072.3,-919.9,-1074.3,-927.4],[4.5,-1090.5,-207.1,-1098.3,-206.2,-1098.8,-210.9,-1091,-211.8],[2.5,663.2,-1145.2,666.6,-1147.3,675.1,-1134.3,671.7,-1132.1],[7.5,-1373.2,52.8,-1387.6,38.4,-1396.6,39.7,-1410.9,35.6,-1407.1,22.5,-1367.6,33.9],[6,1133.8,1090.8,1137.4,1094,1133.2,1098.6,1129.5,1095.3],[2.5,1354.7,54.7,1359.5,54.9,1359.3,61.1,1354.5,60.9,1354.2,67.3,1348.4,67.1,1349,49.2,1354.8,49.4],[7,-1202.1,-482.9,-1206.5,-481.5,-1209,-489.4,-1204.5,-490.8],[2.5,-1001.3,-1397.8,-999.2,-1388.7,-1008.6,-1386.6,-1010.6,-1395.8],[9.75,1208.7,-1003.9,1212.3,-995.6,1201.9,-991.1,1198.3,-999.4],[8,-983.2,-230.5,-987.2,-217.9,-998.3,-221.4,-994.3,-234],[4.5,265.8,1342.6,244.8,1347,243.1,1338.8,264,1334.3],[4,490,1105,492.8,1119,483.2,1121,480.4,1107],[6.5,1055,902.1,1045,904.3,1043.7,898.7,1053.8,896.4],[15,-1229.2,1083.3,-1229,1102.9,-1238.5,1103,-1238.7,1083.4],[6,-1276.8,-246.8,-1273.3,-246.2,-1273.8,-242.8,-1277.4,-243.4],[6,-1111.8,-1386.9,-1119.9,-1386.7,-1120.6,-1402.5,-1112.7,-1402.6],[6.75,-1128.2,-551.2,-1124.9,-551,-1125.5,-541.5,-1128.8,-541.7],[2.5,-1083,940.1,-1080.3,939.5,-1075.5,960.9,-1078.2,961.5],[10,-1362,-1187,-1371.7,-1187.2,-1371.2,-1208.5,-1361.4,-1208.2],[10,-1318.7,-781.2,-1316.2,-770.1,-1327.3,-767.7,-1329.8,-778.7],[14.5,-1184.4,-1334.2,-1191.2,-1334.3,-1190.8,-1354.7,-1184.1,-1354.6],[4,-1050.9,695,-1045.3,696.6,-1049.1,710.5,-1054.1,709.1,-1053.3,706.4,-1054,706.2],[13.5,1279.3,-1078.9,1252,-1070.4,1248.7,-1081,1258.1,-1083.9,1254.9,-1094.2,1263.5,-1096.9,1266.8,-1086.5,1276,-1089.4],[5.5,-1150.1,1065.2,-1136.6,1071,-1141,1081.2,-1154.6,1075.4],[8.5,1248.3,1105.7,1238,1107.3,1236.6,1098.6,1246.9,1096.9],[3.5,946,1092.5,937.4,1101.9,932.5,1097.5,941.2,1088.1],[12.5,1184.7,1271.8,1177.6,1276.9,1174.3,1272.2,1181.3,1267.2],[2.5,964,1061.8,969.7,1066.9,968.3,1068.5,962.6,1063.4],[6.5,-1345,-1138.5,-1330.3,-1138.3,-1330.4,-1127.3,-1345.1,-1127.4],[2.5,-9.5,1132.9,-4.7,1138.6,-10.4,1143.4,-15.2,1137.7],[5,-1190.1,-201.7,-1176.6,-200.1,-1177.4,-193.2,-1190.9,-194.8],[7.5,-1261.1,-1268.3,-1248.9,-1268.6,-1248.8,-1266.4,-1261,-1266],[2.5,-1022.2,-1006.2,-1019.7,-1007,-1017.2,-998.7,-1019.7,-997.9],[2.5,1041.8,-539.1,1046.4,-541.8,1057,-523.6,1052.4,-521],[7,-1098.2,-382.5,-1078.5,-382.1,-1078.7,-374.2,-1081.5,-374.2,-1081.5,-367,-1098.3,-367.4],[10,-1123.6,-578.8,-1133.4,-578.1,-1133.8,-583.5,-1124,-584.2],[2.5,952.9,-881.5,955.4,-884.6,962.1,-879.2,959.6,-876.1],[6,-1151.3,891,-1151.3,902.6,-1160,902.7,-1160.1,891],[12,1290,-948,1286.3,-953.7,1296.5,-960.4,1300.3,-954.8],[6.5,1356.9,-1220.6,1362.3,-1204.7,1352.5,-1201.4,1349.9,-1209.2,1354.9,-1210.9,1352.2,-1219],[5,1398.5,-915.8,1387.9,-913.2,1385.9,-921.4,1396.6,-924],[5.5,-1352.5,1057.8,-1349.7,1060.8,-1361,1071.2,-1363.8,1068.2],[9,1355.7,-1290.8,1357.9,-1291.4,1359.9,-1284.7,1357.7,-1284],[3,1168.9,1268.8,1164.6,1271.4,1163.1,1269,1167.3,1266.3],[10.5,1376.1,-1229.2,1380.8,-1230.8,1384.2,-1220.8,1379.5,-1219.2],[2.5,365.6,1161.3,369.4,1160.9,369.7,1163.7,365.8,1164.1],[8.5,-1377.6,-1073.7,-1369.5,-1074.1,-1368.7,-1056.3,-1376.8,-1056],[5.5,1011.1,1291.1,1012.8,1306.8,1005.7,1307.5,1004.1,1291.9],[14,1273.8,1217.8,1273.1,1211.1,1290.3,1209.3,1291,1216],[2.5,1074.8,-311.3,1080,-309.5,1078.2,-304.5,1073.1,-306.3],[7,1412.9,530.4,1378.6,534.6,1377.8,528.4,1412.2,524.2],[2.5,1015.1,-457.9,1017.1,-459.2,1022.9,-450.4,1020.9,-449.1],[10.5,-1195.8,-829.6,-1193.7,-817.8,-1203.4,-816.1,-1205.5,-827.9],[10,-1046.4,-587.9,-1042.3,-588.1,-1042.2,-584.2,-1046.2,-584],[14.5,1241.2,994.6,1233.5,995.9,1232.5,989.6,1240.2,988.4],[2.5,1086,-666.3,1089.2,-667.4,1091.8,-659.3,1088.7,-658.3],[2.5,1070,193.7,1041.9,206.9,1030.8,183.6,1058.9,170.4],[3.5,1326.6,-236.2,1321.1,-247.2,1336,-254.5,1341.5,-243.6],[2.5,-682.7,-1353.9,-679,-1352.9,-679.7,-1350,-683.5,-1351.1],[6,190.4,1327.9,195.8,1327.2,196.5,1332.8,191.1,1333.4],[21,1275.6,661.9,1287.3,670.6,1278.9,682,1275.9,679.8,1274.2,682.1,1265.4,675.6],[4.5,1196.7,757.4,1205,746.9,1211.8,752.1,1203.5,762.6],[5.5,1240.4,-1185.9,1233.4,-1198.8,1245,-1205,1252,-1192.1],[2.5,91.4,1383.1,93.8,1392.4,84.9,1394.7,82.4,1385.4],[4,-1223.1,-890.9,-1221.7,-884.9,-1226.7,-883.6,-1228.2,-889.6],[5,-1224.5,-1296.4,-1225,-1305.2,-1209.5,-1306.1,-1209,-1297.3],[11,1202,-1020.2,1203.6,-1012.3,1194.4,-1010.4,1192.7,-1018.2],[3,980.5,1058.9,985.6,1063.5,982.8,1066.8,977.6,1062.2],[2.5,-1232.5,1374.4,-1227.9,1385.2,-1233.2,1387.5,-1237.8,1376.7],[2.5,865.3,-765.8,865.3,-763.6,859.8,-761.6,859.8,-763.6,863.1,-765.8],[10,1229.6,-1064.5,1230.4,-1059.2,1221.5,-1057.9,1220.8,-1063.2],[11.5,-1258.8,-675.1,-1255.7,-664.1,-1261.4,-662.5,-1264.5,-673.5],[2.5,1239.4,274,1243.9,274,1243.8,277,1239.3,276.9],[2.5,225.8,1207.3,228.6,1218.2,222.7,1219.7,219.9,1208.7],[15.5,1207.3,969.6,1206.4,963.1,1222.9,960.7,1223.9,967.2],[2.5,-895.3,820.7,-886.5,832.6,-888.4,834,-878.5,847.5,-876.5,846,-869.5,855.5,-871.5,856.9,-867,863,-877.9,871,-879.6,868.7,-895.7,880.5,-898.4,876.8,-916.3,890,-933.2,867.1,-907.1,847.9,-915.9,836],[3.5,979.9,-628.1,973.5,-622.5,970,-626.4,976.5,-632],[7.5,1224.4,-1018.8,1224.7,-1017.8,1215.9,-1015.5,1215.6,-1016.7],[5,1360,209.8,1348.6,215.9,1341.6,203.1,1353,197],[11.25,-1320,694,-1316.6,703.1,-1321.2,704.8,-1324.5,695.7],[2.5,-880.1,1346.6,-876.5,1347,-876.8,1350.4,-880.4,1350],[10.5,995.5,1310,996.8,1325.2,989,1325.8,987.8,1310.6],[13,1380.5,1026.3,1394.2,1024.3,1399.2,1056.8,1391.4,1058,1389.4,1044.9,1386.7,1045.3,1385.8,1039.5,1389.2,1039,1388.3,1032.6,1381.7,1033.7],[7.5,-1095.8,-1353.8,-1095.8,-1359,-1080.9,-1358.8,-1081,-1353.7],[2.5,-1315.6,-6.8,-1311.8,-6.7,-1312,-2.8,-1315.8,-2.9],[8,1257.6,1270.3,1257.2,1279.6,1252.4,1279.4,1252.9,1270],[9,-1108.8,-218.8,-1117.7,-217.8,-1118.5,-225.8,-1109.7,-226.8],[2.5,1219.3,-322,1222.5,-314.8,1218,-312.7,1214.7,-320],[2.5,-196.6,451,-193.2,452,-194,454.9,-197.4,453.9],[19,1265.4,675.6,1277.2,684.3,1269,695.3,1257.3,686.5],[6,-1122.8,-184.7,-1131.8,-183.7,-1133.9,-201.6,-1124.8,-202.7],[12,1241.6,1319,1242.1,1329.8,1236.2,1330,1235.7,1319.2],[6,-1236.3,-645.5,-1244.8,-644,-1246,-650.2,-1241.7,-651,-1241.1,-647.7,-1238.2,-648.2,-1237.8,-646.4,-1236.5,-646.6],[18,1399.8,967.7,1380.8,971.2,1378.7,960.3,1397.8,956.8],[2.5,-1017.9,-197.9,-1015.7,-194.9,-1019.6,-192,-1021.8,-195],[2.5,1058.9,-570.4,1050.7,-565.6,1049.2,-568.2,1057.4,-572.9],[13,-1308.3,-891.2,-1324.8,-887.3,-1326.5,-894.4,-1310,-898.3],[6.5,-1211.5,-515.2,-1215.1,-527.4,-1201.4,-531.4,-1197.8,-519.2],[3.5,-1281.6,-375.2,-1280.4,-362.7,-1289.8,-361.8,-1289.6,-359,-1299.2,-358.1,-1300.4,-370.7,-1295.6,-371.2,-1295.8,-373.9],[2.5,309,1238.7,309.8,1246.8,297.4,1248.1,296.5,1240],[16.5,-1293.6,-345.3,-1349,-342.6,-1347.3,-347.9,-1291.4,-349.4],[14.5,-961.7,1340,-956.5,1341.5,-959.5,1351.8,-964.6,1350.4],[5.5,923.4,1108.5,928.2,1112.8,925.3,1116.1,920.5,1111.7],[11.5,-1121.3,-533.8,-1134.5,-533.1,-1134.9,-541,-1121.7,-541.6],[8.5,1272.3,-961.9,1278.6,-951.7,1273.2,-948.5,1266.9,-958.7],[2.5,535.8,1060.3,526.1,1062.5,525.3,1059,535.1,1056.8],[8.5,-1120,-299.3,-1119.4,-292.5,-1129.8,-291.8,-1130.4,-298.5],[6.5,1294,-1205.2,1296.9,-1196.1,1292,-1194.5,1289,-1203.6],[5,277.8,1263.9,277.4,1254.6,293.3,1253.9,293.8,1263.2],[4,-1280.1,-1343.2,-1270,-1342.6,-1270.2,-1338.1,-1280.3,-1338.7],[10.5,1213.5,-1041.7,1196.7,-1038,1195,-1045.7,1211.7,-1049.4],[14.5,-1153,-853,-1168.9,-851.1,-1169.8,-857.8,-1153.8,-859.7],[2.5,-1024.1,-970.5,-1041.7,-964.9,-1044,-972.1,-1026.5,-977.7],[6.5,-1025.9,645.9,-1035.9,646.1,-1037,606.6,-1027,606.3],[7.5,-922,1357.1,-925.7,1369.3,-933.8,1366.9,-930.1,1354.8],[8,-1235.1,-470.1,-1233.7,-464.2,-1240.4,-462.6,-1241.8,-468.6],[15,-1087.1,-686.7,-1081.3,-687.4,-1080.7,-682.9,-1086.5,-682.2],[3.5,-1212.5,987.5,-1215.3,995.1,-1219,993.8,-1216.2,986.1],[5.5,-1163.8,-363.8,-1158.4,-363.6,-1158.7,-357.3,-1164.1,-357.5],[2.5,-1348,-918.8,-1338.7,-921.1,-1337.2,-917.7,-1347.1,-915.2],[5.5,521.2,-1145.2,528.5,-1135,522.2,-1130.5,514.9,-1140.7],[6,-1163.7,-467.9,-1151.5,-467.2,-1151.9,-459.3,-1164.1,-460],[3.5,1372.1,-560.8,1375.4,-558.8,1370.5,-550.8,1367.2,-552.9],[2.5,-1143.9,1187.6,-1139.3,1189.5,-1141.7,1195.3,-1146.3,1193.4],[3,-13,1045.7,-23.4,1045.6,-23.3,1032.8,-12.9,1033],[11.5,-1222.3,1388.8,-1217,1401.2,-1225.7,1404.9,-1231,1392.5],[14.5,1185.6,1088.5,1178.3,1089.6,1176.8,1080,1184.1,1078.9],[2.5,965.1,-599.3,966.7,-599.1,968.8,-596.4,968.5,-593.6,966.2,-593.9,964.9,-596.6],[10.5,1352.8,1082.7,1341.7,1084.8,1339.4,1073.2,1350.6,1071],[2.5,-419.8,1377.8,-416.1,1377.8,-416.2,1381.3,-419.8,1381.3],[10,-1262.5,-912.8,-1272.1,-910.2,-1273.5,-915.3,-1263.9,-917.9],[4.5,-1060.3,-1315.9,-1060.6,-1310.7,-1071.7,-1311.2,-1071.5,-1316.4],[6,-13.4,1086.1,18.5,1123.7,9.1,1131.6,-22.8,1094.1],[13,1288.5,1201.8,1273.4,1202.8,1273.1,1198.7,1288.2,1197.7],[11.5,1194.2,1254.1,1185.9,1254.6,1185.7,1248.2,1194.5,1247],[5.5,-1292.5,-1272.6,-1288.6,-1272.4,-1288.8,-1268.9,-1292.7,-1269],[6,-1302.4,641.9,-1315.3,648.6,-1317.5,644.5,-1304.6,637.8],[3.5,88.5,1369.1,78.8,1371.5,76.3,1361.7,86,1359.3],[7,-1095.6,-1366.4,-1095.5,-1371.6,-1080.1,-1371.3,-1080.2,-1366.1],[37.5,-1331.1,-323.1,-1354.2,-322.6,-1354.6,-338.9,-1331.5,-339.4],[2.5,-1138.1,-798.9,-1134.5,-799.4,-1133.8,-794.2,-1137.4,-793.7],[6,1285.7,-919.1,1274.7,-912,1272.8,-915,1283.8,-922],[2.5,-804,-1393.5,-799.6,-1397.3,-778,-1372.2,-782.4,-1368.4],[10.5,1333,1187.7,1318.9,1187.8,1318.3,1180.2,1332.8,1179.3],[2.5,1292.2,-215.2,1295.3,-215.6,1295.8,-210.8,1292.8,-210.5],[12,1332,386.8,1334.2,393.5,1325.8,396.2,1323.6,389.5],[7,-1378.3,-1102.3,-1386.4,-1102.1,-1387,-1123.9,-1378.9,-1124.1],[4,1367.6,-1260,1369.9,-1254.4,1366.1,-1252.8,1363.8,-1258.4],[6.5,-1109.4,-195.4,-1105.8,-195.7,-1104.9,-187.1,-1108.5,-186.8],[5,1389.2,-420.8,1383,-424.1,1387.9,-433.2,1394.1,-430],[2.5,1395.8,371.2,1398.6,370.7,1399.3,374.9,1396.5,375.4],[12,-1359.9,706,-1369.8,709.8,-1371.9,704.4,-1362,700.6],[6.5,1155.6,1376.6,1156.1,1372.2,1164.5,1373.2,1164,1377.6],[12,-1149.6,-817.9,-1161.8,-815.5,-1163.5,-824,-1151.2,-826.4],[5.5,-1236.9,-649.5,-1239.9,-648.8,-1240.9,-653,-1228.1,-656.1,-1226.2,-648.5,-1236.3,-646.9],[5,-1133,-390.5,-1125.7,-390.9,-1125.5,-386.9,-1132.8,-386.5],[2.5,-1382.1,-280.1,-1377.9,-280.9,-1377.3,-277.3,-1381.5,-276.6],[16.5,-1128.3,1094.6,-1134.4,1114.7,-1145.4,1111.4,-1139.3,1091.3],[2.5,-81.1,913.1,-83.8,917.1,-86.3,915.5,-83.6,911.4],[21,945.2,1183.7,968.1,1204.2,955.8,1217.8,932.9,1197.3],[2.5,1162.7,-507.9,1142.9,-503.9,1140.9,-513.8,1160.6,-517.9],[3,1008.2,-460,1002.8,-455.8,996.6,-463.7,1002,-467.9],[4,966.6,1083.8,973.2,1089.7,969,1094.4,962.3,1088.5],[12.5,-1244.9,-806.5,-1243.9,-802.2,-1251.4,-800.5,-1252.3,-804.9],[10,1194.2,1267.1,1187.7,1267.7,1184.4,1259.8,1193.6,1258.7],[5,1050.8,1178.3,1052.5,1180.8,1049,1183.1,1047.3,1180.6],[3,998.9,-597,993.4,-592.6,989.2,-597.8,992.1,-600.1,989.4,-603.3,994.3,-607.3,997.5,-603.4,996.9,-605.7,999.2,-606.3,1000.3,-605.2,1002.6,-607.5,1004.9,-603.3,1001.7,-601.5,1001.7,-600,999.3,-598.1,996.6,-601.2,996.1,-600.5],[2.5,-1381.7,366.2,-1392.1,368.3,-1393.9,359.4,-1383.6,357.2],[14.5,-1247.8,-822,-1247.3,-817.9,-1253.4,-817.2,-1253.9,-821.3],[2.5,-948.6,868.3,-947.3,872.1,-950.8,873.3,-952.1,869.5],[7.5,1246.9,-1131.9,1249.4,-1133.2,1253.2,-1126.3,1250.8,-1125],[4,1006.4,1025.5,999.5,1029,983,996.4,989.8,993],[11.5,-1201.6,1212.8,-1208.2,1221.7,-1218.5,1214.1,-1211.9,1205.2],[2.5,1067.3,-567.4,1061.7,-564.9,1057.9,-573.2,1070.4,-578.8,1072.5,-574.2,1065.6,-571.2],[3,-1019.9,-904.2,-1019.3,-900.1,-1028.3,-898.7,-1029,-902.8],[2.5,-400.5,1378.8,-401.2,1382.3,-406.8,1381.2,-406.1,1377.7],[2.5,-5.3,1138.7,-1.8,1143.9,-7,1147.5,-10.6,1142.4],[16.5,-1256.8,-824.8,-1254.7,-815.4,-1262,-813.8,-1264,-823.2],[2.5,1206.7,-702.6,1209.8,-703.1,1210.8,-697.3,1207.6,-696.8],[17,1406.8,1151.2,1407.8,1163.4,1388.9,1164.8,1388,1152.6],[12,-1095.4,-702,-1093.3,-684.1,-1103.7,-682.9,-1105.8,-700.9],[2.5,1209.5,-776.2,1212.8,-777,1214,-772.1,1210.6,-771.3],[3.5,1245.8,-1220.5,1250.2,-1207.5,1203,-1191.9,1198.6,-1204.9],[13,-1187.6,-874.3,-1210.5,-869.1,-1212.5,-877.8,-1189.6,-883],[6.5,-1222.7,-149.4,-1213.6,-147.3,-1218.9,-124.6,-1228,-126.7],[15,1210.4,1329.6,1202.9,1330,1202.2,1317.3,1209.7,1316.9],[2.5,1147.3,183.9,1147.5,187.8,1138.7,188.4,1138.5,184.6],[6,-1202.7,-232.8,-1197.8,-232.8,-1197.9,-227.9,-1202.8,-228],[7,1124.2,952.3,1125.4,956.1,1121,957.6,1125.1,969.9,1118,972.3,1120.8,980.5,1115,982.4,1106.9,958],[2.5,-955.2,1132.7,-952.6,1132,-951.6,1135.7,-954.2,1136.4],[7.5,1272,1343.1,1262.2,1343.5,1261.8,1335.9,1271.7,1335.5],[4,-1088.1,-930.9,-1083.2,-915,-1095.8,-911.3,-1100.6,-927.1],[49.5,-1339.5,-465.6,-1338.5,-460.7,-1340.2,-460.4,-1338.4,-451.6,-1357,-447.9,-1359.7,-461.5,-1357.4,-462,-1355.8,-454.2,-1349.5,-455.5,-1351,-463.3],[12,-957,1385.3,-958.5,1388.7,-965.5,1385.6,-964,1382.2],[2.5,925.9,-694.5,928.7,-690,922.1,-686,919.4,-690.6],[4,1333,-1016.6,1337,-1017.5,1338.7,-1010.4,1334.7,-1009.5],[11,-1159.5,-569.7,-1155,-569.9,-1154.5,-560,-1158.9,-559.8],[2.5,1368.2,364.9,1374.1,363.4,1378.1,379.2,1372.2,380.7],[2.5,684.3,-1045.1,674.6,-1040.5,670.6,-1048.8,680.3,-1053.4],[10.5,1154.9,984.8,1155.9,991.3,1149.7,992.3,1148.7,985.7],[10.5,1303.5,-1207.3,1308.2,-1193,1303.8,-1191.6,1299.1,-1205.8],[16,-1370.9,-80.4,-1417.9,-73.5,-1422.1,-101.9,-1404.9,-104.4,-1403.4,-94.7,-1398.6,-95.4,-1399.9,-104.5,-1375,-108.1],[5,-1084.8,-386.7,-1076.4,-386.6,-1076.5,-382.6,-1084.9,-382.7],[2.5,860,-829.5,857.2,-828.5,858.4,-825.2,840.2,-818.4,837.3,-826.1,858.3,-833.9],[15.5,-1129.4,962.5,-1149.6,966.7,-1152.2,954.8,-1131.9,950.6],[7,1295.8,-1254.2,1293,-1253.4,1294.4,-1249,1274.5,-1243,1275.6,-1239.5,1269.8,-1237.7,1264.1,-1256.3,1292.6,-1264.7],[2.5,1128.5,-771.5,1123.1,-771,1122.7,-776.2,1128.1,-776.6],[4.5,1116.5,-914,1121.2,-916.6,1127.5,-905.7,1122.7,-903],[2.5,-958.1,-365.7,-953.4,-365.2,-953.9,-359.8,-958.6,-360.3],[10,-1052.3,782.3,-1088,803,-1103.3,777.1,-1067.5,756.4],[4.5,997.3,1061.5,1002.3,1056,1015.5,1067.8,1010.5,1073.4],[6,-1237.2,-522.6,-1255.4,-516.9,-1257.5,-523.8,-1239.4,-529.4],[23,1172.8,-979.4,1140.5,-960.1,1125.3,-985.1,1157.7,-1004.4],[10,1344.7,-1297.4,1349.4,-1298.8,1352.8,-1287.4,1348.1,-1286],[5.5,1365.7,-939.9,1351.7,-937.4,1350.3,-944.6,1364.4,-947.1],[2.5,1305.4,833.9,1310.9,850.5,1301.3,853.7,1295.8,837.1],[2.5,589.8,-1058.6,594.5,-1052.3,591,-1049.7,586.3,-1056],[5,1032.2,1165.3,1023.2,1155.4,1034.8,1144.9,1043.8,1154.8],[6,1158.3,1071.5,1145.5,1074.4,1142.8,1062.7,1155.6,1059.8],[17,1351.3,962.5,1342.7,963.8,1340.4,948.6,1349.1,947.4],[4,-1296,-1349.8,-1289.1,-1349.5,-1289.3,-1344.3,-1284.5,-1344.1,-1284.8,-1334.1,-1296.6,-1334.6],[6.5,-1051.2,-389.7,-1066.9,-390.2,-1066.7,-396.3,-1051,-395.8],[6,-1113.1,-430.3,-1108.6,-430.1,-1109,-423,-1113.5,-423.3],[8.5,-1221.9,-1320.2,-1216.9,-1319.9,-1217.1,-1316.2,-1222.1,-1316.5],[2.5,-84.8,473.2,-89,473.4,-89.2,469.1,-84.9,469],[4.5,1353.5,557,1364.9,555.4,1372,605.9,1343,609.9,1341.1,596.4,1344.3,596,1343.5,590.2,1346.7,589.7,1345.7,582.6,1347.7,582.4,1347,577.6,1350,577.2,1348.9,569.8,1351.1,569.5,1350.5,565.2,1354.6,564.6],[7.5,-1239.2,-816.7,-1237.3,-808.2,-1243.2,-806.9,-1245.1,-815.4],[2.5,574.5,-1075.3,577.6,-1077.2,586.2,-1063.1,583,-1061.2],[4,-1043.5,-1337,-1049,-1337,-1049.2,-1350.9,-1043.7,-1351],[11.5,-985.5,-332.2,-983.5,-359.8,-969.8,-358.8,-971.9,-331.1],[5.5,-1020.1,1377.3,-1028.7,1377.6,-1028.9,1370.7,-1020.3,1370.4],[6,-1169.6,-844.1,-1168.4,-836.8,-1180.1,-834.8,-1181.3,-842.2],[6.5,878,1220.2,874.7,1224.7,862,1216.4,865.4,1211],[15.5,-1239.3,-507.1,-1230.4,-509.5,-1228,-500.9,-1245.4,-496.2,-1248.7,-508.2,-1240.2,-510.5],[3,1363.7,-1170.7,1355.7,-1184.2,1361.8,-1187.7,1369.8,-1174.3],[8,-1188.9,-275.2,-1184.6,-275.5,-1184.2,-269.4,-1188.5,-269.1],[4.5,926.2,1127.2,932.2,1132.9,930,1135.1,924.1,1129.5],[12.5,1361.4,1346.3,1346.5,1346.9,1345.8,1329.8,1360.8,1329.2],[3.5,1388.4,-1312.1,1394.3,-1314.2,1395.8,-1309.9,1389.9,-1307.8],[2.5,-12.6,1129.3,-9.5,1132.9,-15.2,1137.7,-18.3,1134.1],[5,-1197.3,-392.5,-1190.1,-391.9,-1190.6,-385.4,-1197.8,-386],[3.5,-1389.5,-1074.5,-1388.3,-1054.9,-1400.5,-1054.2,-1401.7,-1073.7],[2.5,-1110.8,1198.4,-1120.1,1217.4,-1122.7,1216.2,-1113.4,1197.1],[10,1401.7,-514.8,1390.5,-522.1,1398,-533.6,1409.3,-526.3],[6,-1063.5,-417.2,-1058.8,-417,-1059.1,-412.6,-1063.8,-412.9],[9.5,1194.1,1343.9,1186.3,1358.2,1179.7,1354.6,1187.5,1340.3],[2.5,1092.8,-334.9,1095.4,-328.9,1090.3,-326.7,1087.7,-332.6],[2.5,407.5,1375.3,409.2,1393.6,394.5,1395,392.7,1376.8],[7,-1172.7,1144.7,-1154.5,1152.8,-1159.8,1164.5,-1178,1156.3],[4.5,-100.3,1369.7,-99.3,1373.4,-104.4,1374.7,-105.4,1371.1],[3,1030.2,-576.6,1023.5,-571.9,1019.6,-577.3,1026.3,-582],[7,1369,1154.7,1369.1,1171.6,1359,1171.6,1359,1162.8,1365.2,1162.8,1365.1,1154.7],[4,555.3,-1363,551,-1370.1,557.2,-1373.8,561.5,-1366.7],[12,997.9,1160.5,978.9,1183.5,970.3,1176.6,989.4,1153.5],[5.5,1404.3,-1268.7,1395.8,-1265.4,1393.3,-1271.5,1401.9,-1274.9],[15,1351.2,1146.4,1337.7,1147.3,1335.4,1114.9,1348.9,1114],[5,36.6,1173,41.2,1180,37.9,1182.1,33.4,1175],[6,890.1,1184.2,895.5,1189,892.1,1192.9,886.7,1188.1],[2.5,1204.4,-790.5,1182.5,-781.1,1176.3,-792.8,1179.9,-794.1,1175.3,-801.9,1185.4,-815.5],[10.5,-1172.4,-654.4,-1178.1,-653.6,-1179.1,-660.5,-1173.4,-661.3],[3,-1192.9,-651.4,-1190.6,-642.3,-1202.4,-639.4,-1204.7,-648.5],[10.5,-1373.1,-956.2,-1369.5,-956.6,-1369.2,-953.5,-1372.8,-953.1],[3,-1374.3,1114.3,-1365.1,1149.8,-1371.5,1151.4,-1380.7,1116],[16.5,1360.7,1003.2,1349.9,1005.1,1347.8,993.3,1358.6,991.4],[11,-1085.5,-674,-1085.2,-671.5,-1089.8,-671,-1088.9,-664,-1091.7,-663.6,-1092.9,-673.1],[7.5,-1067.7,-477.7,-1055.1,-476.9,-1055.7,-467.6,-1068.3,-468.4],[2.5,-1076.5,-198.7,-1075.7,-190.1,-1080.7,-189.5,-1081.6,-198.2],[9,-1089,-195.5,-1096,-194.9,-1096.4,-199.8,-1089.5,-200.4],[4.5,1355.3,-365.9,1353.6,-359.8,1348.6,-361.2,1347.6,-357.9,1338.4,-360.5,1341,-369.8],[11.5,-1190,-627,-1187.4,-618,-1195.7,-615.7,-1198.3,-624.7],[13.5,-971.5,1388.3,-963,1389.1,-963.3,1392.8,-971.8,1392],[2.5,-24.1,1139.6,-7.6,1158.8,-19.9,1169.3,-36.4,1150.1],[5.5,52,1377.4,30.7,1383.5,28.2,1374.9,49.5,1368.8],[9,-1150,-340.4,-1149.6,-329.4,-1155.9,-329.2,-1156.3,-340.1],[9.75,-1209.6,-1251.7,-1209.9,-1262.9,-1192,-1263.3,-1191.8,-1252.1,-1195.4,-1252,-1195.5,-1255.5,-1197.4,-1255.5,-1197.3,-1252,-1204.3,-1251.8,-1204.4,-1255.3,-1206.2,-1255.3,-1206.1,-1251.8],[10,1353,-1286.8,1354,-1281,1350.4,-1280.5,1349.5,-1286.2],[13.5,-1173.9,1194.8,-1160.8,1204.7,-1167.5,1213.6,-1180.7,1203.7],[5,1391.5,625.5,1376.3,625.9,1375.8,612.2,1391.1,611.7],[6.5,315.4,1349,290.7,1355.6,288.3,1346.6,312.9,1340],[3,1367.6,-544.3,1376.8,-538.1,1374.4,-534.4,1365.1,-540.6],[9,-1178.5,1214,-1165.1,1217.8,-1165.7,1219.7,-1168.3,1219,-1169.3,1222.6,-1166.7,1223.3,-1168,1227.8,-1181.3,1223.9],[10,-1218.3,1251.7,-1225.8,1260.5,-1234.3,1253.5,-1226.8,1244.7],[7.5,1172.1,1262.6,1167.1,1256.8,1174.7,1250.5,1179.6,1256.9],[6,-1267.3,-558.5,-1265.2,-550.2,-1276.1,-547.5,-1278.2,-555.8],[2.5,1021.9,-806.3,1027.2,-798,1022.5,-795.1,1017.3,-803.4],[2.5,-892.6,1017.7,-890.7,1023.1,-895.8,1025,-897.8,1019.6],[4.5,1370.6,-484.8,1372.8,-490.1,1383.3,-485.8,1381.1,-480.5],[4.5,1245.6,1370.7,1249.6,1371.8,1248.7,1375,1244.7,1374],[4.5,-1282.3,1335.6,-1290.7,1340.9,-1300.4,1325.6,-1292,1320.3],[5.5,1132.7,1070,1135.8,1068,1142.7,1078.8,1139.5,1080.8],[9.5,-1220.2,-540,-1217.7,-529.8,-1215.6,-530.3,-1215.1,-528.5,-1229.8,-524.9,-1232.7,-536.9],[11,-1156.1,1160.6,-1139.7,1169.5,-1144.4,1178.2,-1160.9,1169.3],[9,-1175.9,-671.2,-1175.4,-666.9,-1179.7,-666.4,-1180.2,-670.7],[13,1308.9,-220.4,1317.4,-203.9,1303.7,-197,1300.8,-202.5,1303.8,-204,1301.7,-214.6],[5,134.1,1368.3,135.8,1379.8,126.6,1381.2,124.9,1369.7],[10,-1149.4,-560.2,-1145.1,-560.5,-1144.5,-552.6,-1148.8,-552.3],[12,1317.1,1304.3,1299.7,1305.5,1299.3,1299.7,1316.7,1298.5],[9,993.9,936.5,997.7,947.5,977.6,954.4,973.8,943.4],[11.5,1258.2,965.8,1257.4,958.7,1266.2,957.6,1267.1,964.8],[8.5,1362,773,1353.1,774.3,1350.6,757.9,1359.6,756.6],[2.5,1110.3,848.9,1105.6,842.3,1115.1,835.6,1119.8,842.3],[2.5,233.1,1270.9,239.2,1270.2,240.1,1279.2,234.1,1279.8],[12.5,1269.4,1034.1,1262.6,1035.7,1260,1024.5,1266.8,1022.9],[6.5,-910.9,1386.6,-914.4,1396.2,-929.2,1390.8,-925.6,1381.3],[11.5,-1334.8,-1142.9,-1349.2,-1143.4,-1348.8,-1151.8,-1334.5,-1151.2],[2.5,1235.7,-117.2,1235.6,-119,1246.5,-124.3,1247.1,-123.1,1242.2,-120.6,1242.2,-118.4,1247.6,-118.3,1247.6,-117],[6,445.1,1114.5,447.2,1124,428.2,1128.2,426.1,1118.7],[26.5,867.1,-775.7,860,-786.1,871.1,-793.6,878.3,-783.2],[9,177.5,1210.3,172.4,1211.1,170.7,1201,176.2,1200.1,176.8,1203.5,178.2,1203.2,177.7,1199.8,183.5,1198.9,185.2,1209.1,179.2,1210,178.7,1206.7,176.9,1207],[10,-1161.9,-688.9,-1160.2,-677.8,-1170.5,-676.3,-1172.3,-687.4],[5.5,-1274.9,-618.1,-1273.1,-610.2,-1279,-608.8,-1280.9,-616.7],[2.5,855.6,-780.1,861.1,-773.2,858.3,-770.9,852.7,-777.9],[8,164.5,1354,166.2,1363.8,154.1,1365.8,152.5,1356.1],[2.5,1177,1395.9,1183,1396.4,1182.8,1399.9,1176.8,1399.5],[5.5,-1205.5,-329,-1205.1,-323.1,-1209.6,-322.8,-1210,-328.8],[10.5,-1261.9,-624.4,-1259.5,-615.9,-1268,-613.4,-1270.5,-622],[4,1036.2,-720.4,1041.6,-721.1,1042.3,-715.9,1037,-715.2],[4,1271.1,-872.6,1275.2,-867,1277.2,-868.5,1281,-863.2,1272.8,-857.3,1275,-854.2,1268.8,-849.8,1258.8,-863.7],[3,-32.1,1321.1,-23.5,1339.2,-30.2,1342.4,-38.8,1324.3],[6.5,941.7,1108.3,946.2,1112.3,943.2,1115.7,938.6,1111.6],[9.5,-1167.2,1022.8,-1178.5,1021.5,-1177.3,1011.8,-1161.7,1013.7,-1162.4,1019.9,-1166.8,1019.3],[12.5,1000.8,1351,1001.5,1364.9,989.7,1365.5,989,1351.5],[2.5,-1025.4,-1017.9,-1023.2,-1018.4,-1021.2,-1010.3,-1023.5,-1009.7],[2.5,-278,1386.6,-277.2,1390.2,-280.4,1390.8,-281.1,1387.3],[11,-1291.2,1167.1,-1301,1167.7,-1301.5,1160.2,-1291.7,1159.5],[4.5,-1110.6,-471.2,-1109,-464.3,-1117.7,-462.3,-1119.3,-469.2],[5,-1348.5,-880.2,-1343.9,-881.2,-1340.3,-865.1,-1344.9,-864.1],[3,177.7,1271.2,175.3,1282.3,170.8,1281.4,170,1284.9,167.3,1284.3,170.5,1269.7],[8.5,1279.8,1034.2,1270.1,1035.9,1267.9,1023.3,1277.5,1021.6],[2.5,-1137.8,856.6,-1133,864.4,-1137.1,867,-1142,859.2],[10,1179.5,1281.5,1173.4,1286,1170.3,1281.8,1176.4,1277.3],[7.5,-1153.3,-448.4,-1168.6,-449.6,-1168,-458.4,-1152.6,-457.3],[10,1103.3,1201.3,1106.9,1205.7,1108.7,1204.3,1111.8,1208.1,1104.1,1214.2,1097.5,1205.8],[2.5,-1116.9,-528.9,-1116.5,-520.9,-1128.1,-520.4,-1128.5,-528.4],[4.5,1157.9,1131,1159.3,1135.8,1150.1,1138.3,1148.8,1133.5],[2.5,1200.4,-266.6,1207.3,-265.9,1206.9,-260.8,1200,-261.4],[6,1308.5,1383.6,1314.3,1383.3,1314.5,1387.8,1308.7,1388],[5,-1158.4,-363.6,-1154.5,-363.4,-1154.7,-357.1,-1158.7,-357.3],[6,1338.4,727.8,1327.6,734.2,1321.8,724.6,1332.6,718.2],[5,960.8,1112.1,964.6,1115.5,963.2,1117,969.4,1122.5,963.1,1129.5,953.2,1120.6],[5.5,-1214.5,-1372.1,-1225.5,-1372.4,-1225.3,-1383.9,-1218,-1383.7,-1218,-1380.6,-1214.4,-1380.5],[2.5,634.6,-1354.1,638.9,-1350.6,629,-1338.5,624.7,-1342],[3.5,736.4,-949.6,744,-942.3,739,-937.1,731.4,-944.4],[8,-1382.3,700.6,-1395.3,705.6,-1403.6,684.4,-1390.6,679.4],[3.5,1366.2,1181.8,1374.9,1181.2,1375.3,1186.5,1366.6,1187.1],[9.5,-1134.8,-713,-1133.4,-701.4,-1138,-700.9,-1139.5,-712.5],[3.5,981.3,-601.4,977.4,-605.3,981.4,-609.3,985.4,-605.4],[10.5,1352,-1244.2,1364.4,-1247.9,1367.2,-1238.5,1354.9,-1234.8],[8.5,-1132.4,-271.2,-1130.9,-258.2,-1138.1,-257.4,-1139.7,-270.4],[5,273.1,1359.8,248.5,1365.1,246.5,1356.2,271.2,1350.8],[8,-1247.4,-716.3,-1263,-712,-1265.2,-720.2,-1249.6,-724.5],[5,-992.6,613.8,-983.2,615.6,-986.2,630.5,-995.6,628.6],[2.5,-1077.9,-212.3,-1077.4,-207.7,-1081,-207.3,-1081.5,-212],[2.5,971.7,1034.7,967.8,1025.2,974.7,1022.3,978.7,1031.8],[2.5,1321.5,23.6,1329.4,22.9,1330,29.3,1322.1,30],[2.5,1068.4,-668.8,1069.7,-663.2,1057.6,-660.4,1056.3,-666],[2.5,-30.7,1302.2,-27,1309.9,-35.5,1314,-37.8,1309.2,-35,1307.8,-36.4,1304.9],[4.5,1331.5,-343.1,1337.6,-341.5,1336.8,-338.2,1330.6,-339.8],[11.5,1234.8,1098.5,1224.5,1099.9,1222.9,1088,1233.2,1086.6],[15.5,1401.2,469.4,1404.1,488,1389.1,490.4,1386.1,471.8],[4,-1138.8,947,-1152.3,949.7,-1153.9,941.9,-1140.3,939.2],[2.5,988,-718,990.9,-713.4,982.5,-708.3,979.6,-712.9],[4,-1296.4,-1296.3,-1289,-1295.9,-1289.4,-1289.4,-1296.8,-1289.8],[2.5,1175.6,-1298.1,1178.2,-1298.5,1179.2,-1293.2,1176.6,-1292.7],[6,-1099.1,-391.2,-1085,-390.4,-1085.3,-382.4,-1099.4,-383.2],[8.5,1251.6,1268.9,1251.6,1279.3,1245.2,1279.3,1245.2,1268.9],[13,1257.3,1036.7,1250.1,1038.1,1247.4,1023.8,1254.6,1022.4],[2.5,-852.4,1001.3,-856.5,1012.4,-859.6,1011.2,-855.5,1000.2],[19,1286,1051.2,1287.8,1062.3,1279,1063.7,1277.2,1052.6],[4.5,-1310.8,-899.9,-1327.2,-896.2,-1328.9,-903.7,-1312.5,-907.4],[8,-1267.5,-807.7,-1266.2,-801.8,-1272,-800.5,-1273.3,-806.4],[12.5,-1007.8,-649.3,-1015.7,-647.5,-1017.6,-656.2,-1009.7,-657.9],[16,-1085.7,-589.2,-1093.6,-588.8,-1094.2,-602.2,-1086.3,-602.6],[5,1224.7,-1102.7,1226.1,-1096.7,1219,-1095,1217.6,-1101],[5.5,1084.3,1049.2,1076.3,1056.3,1066.8,1045.8,1074.8,1038.6],[7,-1237.4,-1390.5,-1241.8,-1390,-1242.5,-1395.4,-1238.2,-1396],[2.5,1377.2,246.5,1377.6,249.5,1372.4,250.2,1372,247.2],[3,1083.3,-673.5,1085.3,-667.6,1080.2,-665.9,1078.2,-671.7],[8.75,1022.6,-945.6,1024.5,-941.8,1020.5,-939.8,1018.6,-943.6],[6.5,935.3,1116.9,940.8,1122.9,938,1125.5,932.4,1119.5],[4.5,-1348.1,-881.1,-1346.1,-872.5,-1352.5,-871,-1354.5,-879.6],[3.5,1330.4,714.5,1331,718.5,1326.4,719.1,1325.8,715.1],[4.5,592.4,-1382.9,586.5,-1394.8,595.5,-1399.2,601.4,-1387.3],[12.5,-1288.1,-790.1,-1287.2,-786.1,-1295,-784.3,-1295.9,-788.4],[7,-1242.1,-1273.3,-1234.7,-1273.7,-1234.2,-1264.8,-1241.6,-1264.4],[6,-1180,1081.3,-1183.4,1100.4,-1193.9,1098.5,-1190.5,1079.5],[5.25,898.2,1199.2,891.1,1207.3,866.4,1186.2,873.5,1178],[7,975,1099.7,983.7,1107.5,980.3,1111.3,971.5,1103.5],[13,1317.3,-1089,1289.7,-1081,1286.8,-1090.9,1296.2,-1093.7,1293.1,-1104.5,1302.4,-1107.2,1305.2,-1097.6,1314,-1100.2],[4,1246.9,183,1248.6,191.2,1243.8,192.2,1242.2,184],[4,1200.5,-1057.6,1204.8,-1058.5,1205.7,-1053.8,1201.5,-1052.9],[6.5,1234.2,1007,1236,1018.5,1227.8,1019.8,1226,1008.3],[2.5,1109.2,-293.4,1118.6,-300.8,1123.5,-294.6,1114.1,-287.2],[12.5,-1269.4,-807.2,-1285.6,-803.7,-1288.5,-816.5,-1272.2,-820.1],[51,-1361.8,-464.7,-1358.4,-447.6,-1398.3,-439.6,-1399.5,-445.4,-1394.1,-446.5,-1396.4,-457.8],[8,-1278.4,-930.1,-1276.6,-921.4,-1291.4,-918.3,-1293.2,-927],[2.5,-954.5,691.7,-952.8,702.3,-958.7,703.2,-960.4,692.6],[4,-1014.5,-1376.4,-1008.4,-1376.9,-1008.2,-1373.5,-1014.3,-1373],[9.5,-1378,714.6,-1413.7,728.3,-1417.9,717.5,-1382.2,703.8],[7,-1210.6,-607.8,-1205.9,-608.8,-1205.4,-606.4,-1210.1,-605.4],[8.5,1005.1,-749.5,987.7,-744,981.3,-763.4,998.7,-769],[9.5,1331.4,-941.2,1335.3,-942.9,1340.6,-930.5,1336.6,-928.8],[2.5,-1051.5,-894.6,-1050.8,-890.2,-1055.5,-889.4,-1056.2,-893.9],[6.5,1105.3,156.2,1110.6,162.6,1101.7,169.9,1096.4,163.4],[6,-928,1329.5,-922,1331.4,-923.8,1336.9,-929.8,1335.1],[2.5,-1086.2,1309,-1085.5,1319.7,-1091.7,1319.7,-1092.4,1309.3],[5,1340.6,-49,1346.1,-20.2,1322.5,-15.7,1316.9,-44.5],[2.5,1128.5,148.9,1127,142.1,1133.3,140.8,1134.8,147.5],[5,1157.2,-1089.3,1160.3,-1093.1,1164.4,-1089.8,1161.2,-1086],[5,-1296.7,-1279.3,-1302.7,-1279.4,-1302.6,-1284.4,-1296.6,-1284.3],[2.5,-946.6,1016.4,-944,1019.7,-947.4,1022.4,-950,1019.1],[6,1213.4,229.6,1216.5,244.8,1209.5,246.3,1206.3,231],[4,-1206.2,-1214.1,-1210.3,-1214.2,-1209.9,-1225.7,-1206.3,-1225.6,-1206.4,-1222.3,-1205.1,-1222.2,-1205,-1225.4,-1197.4,-1225.1,-1197.6,-1220.8,-1195.8,-1220.7,-1195.6,-1224.9,-1190.8,-1224.7,-1191,-1220.6,-1191.9,-1220.7,-1192.2,-1213.5,-1196.1,-1213.7,-1195.9,-1217.4,-1197.2,-1217.5,-1197.3,-1213.7,-1205.1,-1214,-1205,-1217.6,-1206.1,-1217.7],[5.5,-1172.9,-234.3,-1172,-218.2,-1190.6,-217.2,-1191.5,-233.2],[2.5,-1160.1,-215.2,-1156.1,-215.7,-1155.6,-211.2,-1159.6,-210.8],[2.5,1390.4,743.6,1395.4,742.9,1396.1,747.5,1391,748.3],[12,1256.4,-1042.8,1261.9,-1028.6,1246.8,-1022.9,1240.3,-1039.7,1243.6,-1041,1244.6,-1038.3],[6.75,-1077.2,-246.2,-1070.7,-247.5,-1070,-244.2,-1076.6,-242.9],[12.5,1359.7,524,1366.7,524.9,1366.3,528.3,1359.3,527.4],[10,198.6,1277.9,187.8,1279.3,187.1,1273,190.8,1272.6,190.6,1270.8,186.8,1271.3,186.2,1265.8,196.9,1264.5,197.7,1270.4,193.8,1270.9,194.1,1272.6,197.9,1272.1],[14.5,1045.3,-974.5,1055.4,-957,1050.2,-954,1040.1,-971.5],[8,1303.8,1245.5,1299,1246.2,1298,1238.2,1314.7,1236.2,1316.1,1247.9,1304.3,1249.3],[14.5,1286.8,1177,1272.1,1178.8,1271.5,1169.3,1286.5,1168.7],[6,-1271.9,-637.4,-1280.5,-634.9,-1285.4,-652.8,-1277,-655.2],[6,1013.1,1333.7,1014.3,1349.5,1005.5,1350.2,1004.3,1334.4],[7,-1177.3,-287.2,-1191.2,-286,-1192,-295,-1178.1,-296.2],[3,966.9,1070,972.4,1074.9,969.6,1078,964.2,1073.1],[20.5,941,1240.3,962.2,1260,946,1277.9,936.2,1270.7,924,1259.6],[10.5,-1224.4,-712.1,-1240.5,-707.8,-1243.1,-717.1,-1226.9,-721.5],[15.5,1375.2,-856.9,1380.6,-857.7,1382.4,-845.9,1374.8,-844.8,1373.7,-852.1,1375.8,-852.4],[10.5,-1155,-569.9,-1150,-570.2,-1149.4,-560.4,-1154.5,-560],[2.5,1009.5,-494.8,1015.2,-487.7,1010.6,-484,1004.9,-491.1],[2.5,-966.4,-342.3,-963.3,-342,-964.6,-327.8,-967.6,-328],[12,1227.1,1118.9,1224.8,1108.6,1236.2,1106,1238.5,1116.4],[6,-1324.6,-940,-1336.2,-937.3,-1337.5,-942.3,-1325.8,-945.1],[5.5,-1313.8,-1254.1,-1317.2,-1254.4,-1316.8,-1259.7,-1313.3,-1259.4],[5.5,279.8,1213.9,272.7,1214.9,269.8,1196.7,276.9,1195.6],[6,-1139.2,-1226,-1158.1,-1227.1,-1157.3,-1240.8,-1146.8,-1240.2,-1147,-1237,-1146.1,-1236.9,-1145.9,-1239.9,-1138.5,-1239.5],[2.5,1113.7,-432.8,1103.3,-426,1099.7,-431.6,1110.1,-438.4],[5,-1238.5,-1293.9,-1235.5,-1293.9,-1235.7,-1286.8,-1238.6,-1286.8],[2.5,250.8,1170.5,218.1,1175.9,216.3,1164.9,230.9,1162.4,229.2,1151.7,243.3,1149.4,245,1159.7,248.9,1159.1],[2.5,174.1,1285.1,177.9,1285.9,177,1290.1,173.2,1289.3],[12,-1157,-766.8,-1167.4,-764.4,-1168.6,-769.5,-1158.2,-772],[8.5,1384.2,-1220.8,1385.8,-1216,1381.1,-1214.4,1379.5,-1219.2],[9.5,-1177.3,-616.6,-1171.3,-617.5,-1169.9,-607.8,-1175.9,-606.9],[2.5,31.1,1203.7,33.2,1209.8,24.6,1212.7,22.5,1206.6],[6.5,1205.2,226.2,1207.6,244.2,1195,245.8,1192.6,227.9],[7.5,-1209.5,1244.2,-1194.8,1256.8,-1202.2,1265.2,-1216.8,1252.7],[3.5,1221.9,75.6,1223.5,81.5,1216.7,83.3,1215.1,77.4],[12,-1249,-678.4,-1245.9,-667.2,-1254.5,-664.9,-1257.6,-676],[6.5,-1170.1,-642.5,-1169.5,-637.1,-1173.9,-636.6,-1174.5,-642],[12.5,1364.7,1019.1,1352.4,1021.2,1349.8,1006.1,1362.1,1004],[8.5,-1146.6,-1377.8,-1147,-1363.7,-1170.8,-1364.5,-1170.4,-1374.6,-1166.1,-1374.5,-1166,-1378.4],[11,-1200.2,1130.1,-1210,1128.1,-1206,1108.3,-1196.1,1110.3],[3.5,-1047.8,-395.7,-1043.1,-395.3,-1043.6,-387.6,-1048.4,-387.9],[2.5,-1334.1,-1381.5,-1343.9,-1392.4,-1335.7,-1400.3,-1325.3,-1390.3],[6,-1200.7,-269.5,-1202.2,-276.2,-1190.8,-278.7,-1189.3,-272],[25,-1311.7,-188.3,-1328.8,-184.1,-1336.2,-213.2,-1322.8,-216.7],[11,865.9,1339.1,818.3,1376.7,809,1364.9,858.1,1326.8],[8.5,1353,-1269.6,1354.2,-1265.3,1348.9,-1263.7,1347.6,-1268],[4,-1284.1,-1360.8,-1279.2,-1360.5,-1279.5,-1354.1,-1284.5,-1354.4],[6.5,1260.8,1344.1,1261.2,1350.9,1251.1,1351.5,1250.8,1344.6],[10.5,-1137.3,-421.7,-1133.7,-421.9,-1133.4,-413.2,-1136.9,-413],[34.5,629.3,-1117.6,603.6,-1100.4,585.6,-1126.9,611.3,-1144.1],[14,-1171.1,1183.2,-1185.2,1205.7,-1200.1,1196.5,-1186,1174],[2.5,409.6,1102.9,400.5,1106.1,398.1,1099.5,407.2,1096.2],[3.5,690,-1134.2,684.9,-1130.9,682.7,-1134.3,687.8,-1137.6],[6,-1138.3,-908.8,-1158.6,-903.9,-1165.8,-933.6,-1145.6,-938.5],[9.5,1165.4,101.8,1131.9,112,1124.6,88.3,1158.1,78.2],[3.5,-1173.5,1370,-1185.5,1375.2,-1188.8,1367.7,-1176.7,1362.5],[9,1299.7,-64.2,1306.7,-64.9,1307.3,-58.6,1312.9,-59.2,1313.5,-53.1,1301,-51.8],[2.5,398.9,1138.6,393.1,1139.3,392.4,1134.1,398.1,1133.3],[3,-1055.6,-1326.7,-1052,-1326.6,-1052.2,-1318,-1055.8,-1318.1],[9.5,1194.1,1283.2,1187.1,1288.6,1184.3,1285,1191.3,1279.6],[8.5,1322.8,-947.1,1326.2,-939,1317.5,-935.4,1314.1,-943.4],[7.5,1043.1,-744.6,1040.8,-755.5,1048.1,-756.9,1050.3,-746.1],[2.5,1074.7,-500.8,1068.5,-495.9,1061.7,-504.5,1065.4,-507.3,1065.4,-509.3,1069.6,-503.7,1070.9,-503.8,1072.7,-501.6,1074,-501.6],[7,-1276.9,-591.9,-1281.2,-591.1,-1282.5,-597.8,-1278.2,-598.6],[4,1132.2,1125.7,1135,1129.4,1130.8,1132.6,1128,1128.8],[9.5,1218.1,-1088.6,1217.8,-1093.9,1222.7,-1094.1,1222.9,-1088.8],[2.5,-639,-1361.5,-633,-1361.2,-633.4,-1353.9,-639.4,-1354.2],[11.5,-1035.2,-668.2,-1038.8,-667.1,-1040.6,-673.1,-1037,-674.2],[3.5,977.6,1062.2,982.8,1066.8,979.2,1070.7,974,1066.1],[14.5,1185.2,1276.8,1180.4,1280.3,1178.3,1277.4,1183.2,1274],[2.5,-425.4,1376.5,-420.1,1377,-420.4,1379.6,-425.7,1379.1],[9.5,-1037.2,-578.2,-1036.7,-566.9,-1030.2,-567.2,-1029.8,-559.6,-1040.9,-559.1,-1041.8,-578],[10,-1345.5,-1065.1,-1330.4,-1064.7,-1330.5,-1060.9,-1345.6,-1061.3],[15.5,1031.6,1216.6,1046,1231.8,1036.1,1241.1,1021.6,1225.9],[3,-1209.2,-170.4,-1202.8,-170.8,-1202.6,-167.9,-1209,-167.5],[12,1217.2,1310.1,1209.8,1310.4,1209.2,1298,1216.7,1297.7],[20.5,1048.6,1189,1018.3,1223.6,1003,1210.4,1033.3,1175.8],[2.5,1117.1,819.1,1125.4,825.8,1121.3,830.9,1113,824.1],[2.5,936.6,-724,930.7,-721.6,928.8,-726.4,934.7,-728.7],[2.5,-1007.8,-1340.6,-1006.5,-1331,-1011.2,-1330.4,-1012.5,-1340],[7.5,1278,-930.8,1282.9,-923.2,1274.4,-917.8,1269.5,-925.4],[6,-1225,-381.2,-1225.5,-385.8,-1215.5,-386.7,-1215.1,-382.1],[6,1371.9,-24.7,1347,-20.8,1340.8,-59.5,1365.8,-63.4],[3.5,-1102.8,1036.6,-1104.6,1047,-1122.5,1044,-1120.7,1033.5],[8.5,1019.6,-751,1013.4,-780.9,1037.4,-798.6,1046.6,-782.4,1029.8,-771.8,1034.8,-760.2],[14.5,-1238.3,-601.7,-1237.2,-594.2,-1244.1,-593.3,-1245.1,-600.8],[8,-1103.9,-585.9,-1099.2,-585.6,-1099.5,-579.4,-1104.2,-579.6],[11.5,-1330.5,-1246.8,-1322.1,-1247.4,-1321.7,-1241.4,-1330.1,-1240.7],[7,-1190.2,1047.2,-1191.8,1057.2,-1209,1054.6,-1207.4,1044.5],[3,1218,-780.1,1221,-780.8,1221.8,-777.6,1218.8,-776.9],[5.5,1396.6,-1368.4,1397.6,-1362.1,1378.2,-1359,1377.3,-1365.3],[6.5,1159.8,1090.6,1148.4,1093,1146.3,1083,1157.6,1080.5],[9,-1019.5,-551.7,-1012.7,-552,-1012.5,-548.4,-1019.3,-548.1],[6.5,-1111,-327.2,-1110.3,-320.5,-1115.9,-320,-1115.4,-315.1,-1117.7,-314.9,-1118.7,-326.5],[19.5,-1196.2,1081.3,-1196.2,1103.1,-1217.7,1103.1,-1217.7,1081.3],[11.5,-1344.1,-1113.8,-1329,-1113.4,-1329.3,-1103.1,-1344.4,-1103.5],[3.5,981.3,1054,988.5,1060.4,985.6,1063.5,978.5,1057.1],[8.5,-1355.8,711.5,-1351.2,724.3,-1362.8,728.4,-1367.4,715.6],[4.5,-1229,-1295.2,-1228.8,-1290.9,-1235.9,-1290.5,-1236.1,-1294.8],[2.5,1298.7,-858.1,1299.9,-854,1295.6,-852.7,1294.4,-856.8],[6,-1118.5,-1372.3,-1112.7,-1371.8,-1113.8,-1359.8,-1119.6,-1360.3],[3.5,1364.4,1176,1372.9,1174.5,1373.9,1180.1,1365.3,1181.5],[9,-1197.5,1227.8,-1180.9,1241.5,-1186.7,1248.3,-1203.2,1234.6],[2.5,1102,-744.7,1105.6,-741,1100.1,-735.8,1096.5,-739.6],[5.5,-1230,-633.5,-1232.4,-643.3,-1223.8,-645.3,-1221.4,-635.6],[3,116,1276.5,111,1265.5,134.7,1254.8,139.8,1265.7],[11.5,1171.2,1334.5,1161.3,1327.5,1168,1318.2,1177.8,1325.1],[4.5,1329.8,-350.8,1334.6,-358.3,1345.2,-351.6,1340.4,-344.1],[3.5,-1024.8,-303.1,-1015.8,-301.6,-1017.7,-290.4,-1026.7,-292],[9,-1352.3,-1187.7,-1360.9,-1187.6,-1360.9,-1196.3,-1352.4,-1196.4],[7.5,1032,1306,1016.6,1307.5,1015.1,1291.3,1030.4,1289.8],[2.5,735.2,-1161.8,736.2,-1159,729.6,-1156.5,728.6,-1159.3],[9.5,1310.7,1163.5,1295,1164,1294.8,1155.7,1296.9,1155.6,1297,1158.5,1300,1158.4,1299.9,1155.3,1305.5,1155.2,1305.6,1158,1310.5,1157.9],[7.5,942.9,-823.6,958.8,-799.3,945.8,-790.9,942.1,-796.5,941,-795.7,932.4,-808.9,933.2,-809.4,929.6,-815],[17.5,-1300.3,1222.6,-1327.2,1227.2,-1337.2,1169.3,-1310.3,1164.7],[12,1096.1,-1003,1102.3,-990.7,1094.7,-986.9,1088.5,-999.1],[2.5,-795.2,1117.7,-789.5,1124.3,-796.4,1130.3,-802.2,1123.7],[4.5,1234.8,1344.5,1223.9,1345.4,1223.3,1338.1,1234.2,1337.2],[18,1164.2,800.7,1169.6,806.2,1166.7,809,1161.3,803.5],[2.5,-994.6,-899.8,-988.2,-900.4,-987.9,-897.7,-994.3,-897],[7,-1160.8,-319.6,-1157,-319.9,-1156.5,-314.4,-1160.3,-314.1],[5,-1067.7,-370.6,-1063.1,-370.3,-1063.4,-365.9,-1068,-366.2],[2.5,-633.8,-1355.3,-628.6,-1355,-629,-1348.9,-634.2,-1349.2],[2.5,1292.5,-855.3,1294,-851.4,1288.2,-849.2,1286.7,-853],[2.5,-789.5,1168.3,-787.8,1166.6,-774.1,1180.6,-775.9,1182.3],[4,679.5,-1136.6,685.3,-1127.6,677.9,-1122.9,672.1,-1131.8],[2.5,-1363.7,-619.2,-1422.8,-617.2,-1423,-622,-1363.8,-624],[11.5,-1007.5,-622.5,-1001.8,-623.3,-1001.3,-619.5,-1007,-618.8],[5.5,1084,97.3,1095.9,85.2,1109,97.7,1085.3,122.3,1076,113.5,1088,101],[8.5,-1206.7,-615.9,-1221.9,-611.4,-1224.2,-619.3,-1209.1,-623.8],[2.5,1279.3,-1277.8,1280.1,-1275.4,1275.1,-1273.7,1274.3,-1276.1],[6.5,-79.9,1076,-74.9,1082.1,-81.6,1087.5,-86.6,1081.4],[2.5,180.1,1182,179.7,1178.6,196.7,1176.7,197.1,1180],[2.5,723.8,-1233.3,726.1,-1227.8,717.6,-1224.3,715.3,-1229.8],[6,-1274.9,-1391.9,-1272.3,-1388,-1277.1,-1384.8,-1279.7,-1388.8],[4,942.2,-1143.5,944.7,-1143.6,944.9,-1139.9,951.8,-1140.3,952.2,-1133.6,942.8,-1133],[7.5,-1095.6,-589.4,-1104.8,-589.2,-1104.9,-601,-1095.8,-601.1],[9,-1212.3,-558.5,-1221.6,-556.7,-1225.5,-575.4,-1216.1,-577.3],[6,1172.8,1271.2,1167,1275.3,1165,1272.6,1170.9,1268.4],[4.5,1238.2,-952.2,1243.7,-942.3,1237.1,-938.6,1234.9,-942.5,1212.5,-930,1210.2,-934.3,1213.4,-936.1,1212.5,-937.8],[3,-1300.5,-1349.9,-1296,-1349.8,-1296.3,-1339.9,-1300.9,-1340],[11.5,1397.4,1405.8,1388.1,1404.2,1390.7,1389,1400.1,1390.6],[8.5,1073.7,-1015.2,1081.5,-1008,1074.2,-1003.4,1067.7,-1008.8],[7,-1229,1200.6,-1245.5,1203.6,-1247.7,1191.5,-1231.2,1188.6],[7,-1232.3,-1389.5,-1236.3,-1389.4,-1236.5,-1395.8,-1232.5,-1395.9],[4.5,-1130.6,989.5,-1129.7,1001.3,-1141.2,1002.2,-1142.1,990.4],[2.5,1345.6,463.4,1346.4,467.5,1340.7,468.6,1339.9,464.5],[6.5,-1369.9,-1313.5,-1359.1,-1312.6,-1359.6,-1307.4,-1370.3,-1308.4],[2.5,948.9,-1144.7,943.8,-1144.5,943.2,-1157.7,948.3,-1158],[14,-1262.2,-860.8,-1258.7,-846.7,-1273.1,-843.2,-1276.6,-857.3],[2.5,1346.6,709.8,1347.9,715.3,1340,717.1,1338.7,711.7],[2.5,983.5,165.6,983.2,154.8,996.9,154.5,997.2,165.2],[10.5,1280,-1273.5,1286,-1275.4,1289,-1266.4,1283,-1264.4],[10,-1317.1,-828.4,-1327.1,-826.2,-1328.8,-833.9,-1318.8,-836.1],[10,-1054.2,-633.5,-1053,-623.8,-1060.4,-622.9,-1061.6,-632.6],[11.5,-1101,1018.3,-1101.9,1032.2,-1121.2,1030.9,-1120.3,1017],[6,-1055.2,-407.8,-1053,-407.6,-1053.5,-400.2,-1055.7,-400.4],[18,-1155,1085.8,-1159.4,1104.5,-1181.2,1099.5,-1176.8,1080.8],[5.5,932.2,1120.1,938.3,1126.7,935.5,1129.2,929.5,1122.6],[7.5,-1232,-622.1,-1238.5,-621,-1240.5,-632.9,-1234.1,-634],[7.5,1241.2,-1115,1246.6,-1118.5,1253.8,-1107.9,1248.4,-1104.3],[3,-1225,-352,-1218.8,-352.4,-1218.3,-344.2,-1224.5,-343.8],[5.5,1302.4,-815.9,1292.4,-814.5,1291.2,-822.9,1293.1,-823.1,1292.4,-828,1300.5,-829.1],[7,-1039.5,851.2,-1032.8,855,-1035.7,860.3,-1042.5,856.5],[2.5,907.2,-679.5,915,-686.3,919.8,-680.8,912,-674],[7.5,-1203.1,-701.9,-1217.9,-697.4,-1219.5,-702.6,-1204.7,-707.2],[11,1396.2,796.6,1381.2,801,1374.7,779.6,1389.8,775.1],[10.5,-1115.6,-577.4,-1122,-577.1,-1122.6,-588.4,-1116.2,-588.7],[13,-1013.6,-696.6,-1026.4,-695.3,-1027.8,-709.4,-1009.7,-711.2,-1008.8,-702.6,-1014.2,-702.1],[5,849.2,1186,859,1193.1,850.2,1205.2,854.5,1208.3,852.1,1211.7,838,1201.6],[15,1321.5,983.8,1323.8,997.6,1313.3,999.5,1310.9,985.6],[2.5,-1391.7,-739.5,-1388.3,-739.3,-1388.6,-734.6,-1392,-734.9],[5,-1373.6,401.8,-1381.9,403.6,-1384,393.9,-1375.8,392.1],[4.5,-1263.4,-992.7,-1261.9,-983.7,-1271,-982.2,-1272.5,-991.2],[13.5,-1342.4,-1177.5,-1328.1,-1177.1,-1328.4,-1168.5,-1342.7,-1168.9],[6.5,1385.7,-265.2,1384.4,-271.6,1393.3,-273.4,1394.8,-266.1],[3.5,1188.2,-814.4,1192.9,-817.2,1196.6,-811,1191.8,-808.2],[2.5,1364.5,-593.5,1366.4,-587.5,1360.6,-585.8,1358.8,-591.8],[7,-1172.2,-421.6,-1164.4,-421.1,-1164.9,-412.4,-1172.7,-412.9],[5,-1142.5,-348,-1141.9,-337.8,-1149.3,-337.4,-1149.9,-347.6],[2.5,1021.9,-615.7,1023.6,-612.5,1017.2,-609,1015.4,-612.2],[4,1381.1,-1148.2,1368.5,-1169.4,1372.6,-1171.8,1385.2,-1150.7],[4,-1102.2,-576.4,-1099.7,-576.3,-1099.8,-572.2,-1102.4,-572.3],[6,1193.3,1300,1188.8,1304.2,1186.9,1302.2,1191.5,1298],[10.5,1262.2,989.9,1254.9,991.2,1252.6,979.3,1259.9,977.9],[4.5,230.6,1196.6,233.7,1196,235.7,1206.7,232.6,1207.3],[2.5,-895.5,1113.1,-891.7,1112.2,-890.7,1116.7,-894.6,1117.5],[8.5,1275.2,1351.2,1268.5,1351.3,1268.4,1343.9,1275.1,1343.8],[4.5,-1197.3,961.9,-1200.2,970.5,-1218.5,964.2,-1215.6,955.6],[7,-1026.7,-533.4,-1026.5,-525.8,-1035.8,-525.6,-1036,-533.2],[13,972.8,1265.1,974.9,1285.2,958.3,1286.8,957.7,1280.5,960.3,1280.2,960.1,1278.9,961.9,1278.8,961.7,1276.7,963.9,1276.5,963.5,1272.9,967.7,1272.5,967.4,1269.3,969.8,1269,969.4,1265.5],[32.5,1104.2,-816.1,1112.4,-821.2,1114.6,-817.7,1116,-818.6,1118,-815.6,1120.1,-816.9,1118.8,-819,1120.4,-820.1,1118.2,-823.5,1125.6,-828.1,1139.1,-806.7,1131.7,-802,1129.1,-806.2,1127.1,-804.9,1125.8,-806.9,1121.8,-804.5,1117.9,-810.7,1115.1,-808.9,1122.7,-797,1115.7,-792.6,1113.3,-796.4,1107.5,-792.8,1109.8,-789,1102.4,-784.4,1098.8,-790,1099.6,-790.5,1089.4,-806.5,1097,-811.3,1098.9,-808.4,1100.4,-809.3,1102.8,-805.4,1108.7,-809],[18.5,-1162.9,994.3,-1176.3,993.4,-1175.2,975.5,-1161.7,976.4],[11,1097.1,-1026.8,1099.3,-1021,1092.8,-1018.5,1090.6,-1024.3],[16.5,1215,1044.2,1192.2,1048.1,1188.8,1028.4,1211.5,1024.5],[4,160.9,529.7,166.5,527.9,168.5,534,162.9,535.8],[2.5,1342.4,-702.6,1344.9,-692.5,1341.6,-691.6,1339.1,-701.8],[9,-1379.7,415.6,-1387.4,417.9,-1393.4,397.2,-1385.7,395],[10,-1166.7,-791.5,-1165,-782.5,-1170.6,-781.4,-1172.4,-790.4],[6.5,-1170,-649.6,-1168.2,-649.9,-1167.2,-643.3,-1169.1,-643.1],[2.5,1158.8,268.2,1160.5,275.7,1156.6,276.6,1154.8,269.1],[13,-1256.9,-759.4,-1272.5,-755.6,-1274.4,-763.6,-1258.8,-767.3],[11,-975.1,1390.5,-968.8,1393.9,-970.4,1396.7,-976.6,1393.3],[2.5,1236.8,-1391.5,1226.3,-1390.2,1224.2,-1407.3,1234.8,-1408.6],[9,1237,1105.3,1226.1,1107,1225.1,1100.6,1236,1098.9],[2.5,961,1024.2,964.9,1022.6,968.5,1030.9,964.6,1032.6],[22.5,948,1217.7,930.2,1237,911.3,1219.8,929.1,1200.5],[4,-1275.2,1033.7,-1275.5,1022.1,-1271.4,1022.1,-1271.2,1033.7],[2.5,1100.4,1182.9,1094.8,1187.4,1088.7,1179.9,1094.3,1175.3],[11.5,1376,-602.6,1361.7,-598,1344.8,-649.7,1357.3,-654.1],[9,1372.2,-1225.1,1373.8,-1217.9,1363.4,-1215.8,1361.9,-1222.9],[15.5,1116.5,1303.9,1119.8,1303.7,1120.3,1310.6,1117,1310.8],[5.5,1255.4,1246.7,1243.9,1246.8,1243.9,1238.4,1255.3,1238.3],[14.5,-1231,-1335.8,-1238,-1335.7,-1238.2,-1346.4,-1231.1,-1346.5],[4.5,950.6,1052.1,955.1,1058.5,947.9,1063.6,943.4,1057.3],[14.5,-1213.6,-917.7,-1227.7,-915.2,-1228.9,-921.5,-1214.8,-924.1],[2.5,1008.1,-1122.8,1015.4,-1109,1009.5,-1105.8,1002.1,-1119.7],[2.5,1195.6,-660.2,1181.6,-654.8,1177.8,-664.4,1188.3,-668.5,1190.9,-661.8,1194.4,-663.1],[3,-1154.5,-837.6,-1165.5,-835.5,-1168.1,-849,-1157.1,-851],[5.75,-1126.3,-426.4,-1120.3,-426.6,-1120.2,-422.5,-1126.1,-422.2],[2.5,1132.4,-841.4,1125.5,-837.4,1116.8,-852.5,1123.6,-856.4],[13.5,1193.2,973.9,1185.8,975.1,1183,957.9,1190.5,956.8],[6.5,-1397.9,-1249.3,-1393.2,-1249,-1394.1,-1236.5,-1398.8,-1236.9],[7.5,-1123.7,-600.2,-1123.4,-589,-1134.5,-588.7,-1134.9,-599.9],[13.5,1216.4,1053.9,1218.1,1064.3,1207,1066.1,1205.3,1055.7],[5.5,-1301.8,143.1,-1306.4,142,-1305,136.4,-1300.4,137.5],[7.5,-1169.6,-715.8,-1168.2,-707.5,-1179.3,-705.6,-1180.8,-713.9],[8.25,-1109,-442.3,-1103.2,-442.5,-1103,-437.5,-1108.8,-437.3],[2.5,1347.8,-878.4,1349,-873.1,1345,-872.2,1343.8,-877.5],[6,1149.2,1101,1152.8,1107.8,1147.5,1110.7,1143.8,1103.9],[6.5,1297.5,-1005.3,1300.6,-998.8,1294.1,-995.7,1291,-1002.1],[2.5,1165.4,259.7,1169.2,259.4,1169.8,267.9,1166,268.1],[10.5,-1241.7,-915.8,-1238.8,-906,-1247.2,-903.5,-1250.2,-913.3],[3.5,401.4,1283.6,403.9,1308,395.4,1308.8,393,1284.4],[4.5,-1191.5,-357.6,-1187.7,-357.2,-1188.9,-345.1,-1192.7,-345.5],[3.5,-1282.6,-327.3,-1266.6,-315.7,-1272,-308.3,-1288,-319.9],[7,-947.2,873.2,-940.6,886.9,-963.5,897.9,-970.1,884.2],[7.5,-1209.6,-1279.4,-1210.2,-1291.4,-1192.8,-1292.3,-1192.2,-1280.2],[9,-7.3,1283,-3.6,1289.5,-6.4,1291.1,-10.2,1284.7],[4.5,920.1,1112.4,925,1117,920.3,1121.9,915.4,1117.3],[10,261.9,1379.2,263.6,1388.8,255.2,1390.3,253.5,1380.6],[12,1293.7,1286.1,1277.5,1286.8,1277.1,1278.4,1293.3,1277.7],[10,1207.4,-1087.4,1206.8,-1093.2,1217.1,-1094.2,1217.7,-1088.4],[8,-1200.9,-566,-1194.5,-566.8,-1193.4,-558.3,-1199.8,-557.5],[6,1069.5,1184.9,1073.5,1190,1069.7,1193,1065.8,1187.8],[14.5,1231,1070,1232.2,1079.8,1220.9,1081.1,1219.7,1071.3],[8.5,-1081.2,-1298,-1095.9,-1298.3,-1095.8,-1303.9,-1090.8,-1303.8,-1090.7,-1305.8,-1084.9,-1305.7,-1084.9,-1303,-1081.1,-1303],[6,-1312.1,655.3,-1315,649.9,-1302,643,-1299.1,648.4],[6,19.1,1284,24.6,1297.4,14.7,1301.4,9.3,1288],[2.5,-903.4,1061.1,-899,1063.7,-901.7,1068.4,-906.1,1065.9],[7.5,-1310,623.6,-1305.2,633.5,-1308.9,635.3,-1313.8,625.4],[2.5,1080,-309.5,1087.7,-306.8,1085.2,-299.8,1077.5,-302.4],[5,1343.7,184.4,1348.9,194.7,1337.7,200.4,1332.4,190.1],[3,1388.7,-958.8,1376.3,-956.9,1375,-965.4,1387.3,-967.3],[3.5,1064.8,-507.6,1059.1,-503.9,1053.9,-511.6,1060.9,-516.2,1064.1,-511.4,1062.8,-510.5],[4.5,-1199.9,-331.4,-1194.1,-332.1,-1193.4,-327,-1199.2,-326.2],[2.5,1369.8,319.7,1372.7,330.5,1369.8,331.2,1372,339.4,1357.6,343.1,1352.7,324.2],[27.5,1154.4,-845.1,1161.3,-849.4,1163.7,-845.6,1165.9,-847,1167.8,-843.9,1169.9,-845.2,1168.6,-847.3,1170.2,-848.4,1167.5,-852.7,1174.5,-857.1,1188.7,-834.6,1181.6,-830.2,1178.9,-834.4,1176.9,-833.2,1175.6,-835.2,1171.7,-832.7,1167.7,-839,1164.9,-837.2,1172.5,-825.3,1165.5,-820.9,1163.1,-824.7,1157.3,-821.1,1159.7,-817.3,1151.9,-812.4,1148.3,-818.1,1148.9,-818.5,1138.5,-834.9,1146.7,-840,1148.8,-836.7,1150.2,-837.6,1152.7,-833.6,1159.1,-837.6],[11.5,-1150,-666.9,-1150,-670.4,-1145.6,-670.3,-1145.7,-666.9],[13,-1281,-768.6,-1277.8,-754.6,-1284.3,-753.1,-1287.5,-767.2],[10,-1282.7,-943.2,-1280.2,-930.6,-1294.3,-927.8,-1296.8,-940.5],[8.5,-1157.6,-347.6,-1157.2,-339.1,-1163.1,-338.8,-1163.5,-347.3],[10.5,-1116.2,-508.1,-1110,-508.6,-1109.6,-503.8,-1115.7,-503.2],[8.5,-1219.7,-736.3,-1217.2,-726.5,-1227,-724.1,-1229.4,-733.9],[12,1276.2,-1148.4,1259.1,-1139.6,1252,-1153.8,1269.4,-1160.6],[3,1217.4,-360.5,1220.3,-353.9,1215.2,-351.6,1212.2,-358.2],[19,525.2,-1325.5,545.6,-1337.5,557.2,-1318,536.8,-1306],[2.5,-1282.1,-1223.5,-1271.1,-1222.8,-1271.5,-1215.7,-1282.5,-1216.4],[6.5,-1211.1,-739.4,-1229,-734.6,-1232.6,-747.7,-1214.6,-752.5],[3.5,1336.3,-228.2,1334.2,-235.2,1344.5,-238.2,1346.5,-231.2],[9,1020.9,-881.8,1014.8,-878.4,1006,-893.6,1016.7,-899.6,1020.9,-892.3,1016.4,-889.7],[11.5,-1159.3,-561.7,-1169.5,-560.9,-1170.4,-571.4,-1160.2,-572.2],[4.5,-1376.2,1107.2,-1374.3,1114.3,-1384.8,1117.1,-1386.7,1109.9],[5,-42.5,1078.6,-39.6,1076.2,-28.6,1089.4,-31.4,1091.8],[3.5,-1365.2,-1291.2,-1374.4,-1291.4,-1374,-1305,-1364.9,-1304.8],[9,1199.3,-1091,1187.2,-1091.6,1188.4,-1115.5,1200.5,-1115],[2.5,1182.7,-1103.7,1185.4,-1100.2,1179.6,-1095.6,1176.9,-1099],[6,-1244.3,-1295.5,-1238.4,-1295.1,-1239.1,-1283.5,-1245,-1283.9],[7,1275.9,993.8,1276.5,997.3,1268.5,998.7,1267.9,995.2],[6.5,1360.8,1234.5,1362.1,1245.8,1352.5,1246.9,1351.3,1235.6],[2.5,-1047.6,-264.6,-1041.3,-264.1,-1042.7,-243,-1049,-243.4],[6.5,-1188.3,-479.5,-1185.9,-469.3,-1196.9,-466.7,-1199.3,-476.9],[2.5,1201.1,-366.2,1202.2,-362.4,1198.7,-361.4,1197.6,-365.2],[12.5,-1296.5,-285.5,-1312.7,-268.2,-1322,-276.9,-1305.8,-294.1],[2.5,-20.5,1119.9,-16.6,1124.6,-22.3,1129.4,-26.2,1124.7],[2.5,1019.7,-623.6,1013.6,-620.7,1006,-636.4,1014.8,-640.6,1017,-636,1014.7,-633.8],[2.5,91.7,1347,91.9,1350.7,87.3,1351,87.1,1347.2],[6,-1379.8,1078.5,-1375.5,1093.7,-1379.6,1094.9,-1383.9,1079.7],[4.5,-29.9,495,-28.7,502.4,-35.3,503.5,-36.5,496.1],[6,246.1,1268.9,245.8,1260.8,261.3,1260.3,261.6,1268.3],[14.5,1207,1066.1,1208.5,1075.6,1197.3,1077.4,1195.8,1067.9],[7.5,-1290.5,-1264.6,-1280.4,-1264.1,-1280.5,-1261.9,-1289.1,-1262.3,-1289.3,-1257.6,-1290.8,-1257.7],[2.5,962.9,1064.8,967.6,1070,964,1073.2,959.3,1068],[4.5,1366.8,-708.6,1354.3,-703.5,1350.2,-713.4,1362.8,-718.5],[2.5,-38.7,1308.5,-34.8,1315,-41.4,1319,-45.3,1312.5],[6,1147.9,1134.6,1150.1,1139.2,1140.2,1144,1138,1139.4],[7,1237,1345.5,1236.3,1337.8,1247.6,1337,1248.2,1344.6],[8,1243,1280.2,1243,1287.1,1234.2,1287.1,1234.1,1280.2],[8.5,-1193.4,-502.6,-1191.7,-496.6,-1200.7,-494,-1202.5,-500],[17.5,1092.2,1328,1093.1,1343.9,1086.3,1344.3,1085.4,1328.4],[11.5,-1173.9,-486.2,-1184.5,-487.1,-1184,-492.2,-1173.5,-491.3],[8.5,-1130.9,-324.7,-1130.5,-314.5,-1141.1,-314.1,-1141.5,-324.3],[6,1392.6,-1385.2,1393.9,-1380.7,1373.7,-1375.2,1372.5,-1379.7],[10.5,-1332.5,542.7,-1349,550.2,-1361.7,522.7,-1345.3,515.2],[2.5,-753.2,-1230.7,-749.7,-1230.9,-749.3,-1225.7,-752.8,-1225.4],[6.5,-1076.8,-302.6,-1072.6,-302.2,-1073.3,-293.2,-1077.5,-293.5],[5.5,-1028,1367.4,-1028.6,1356.7,-1019,1356.1,-1018.4,1366.8],[10,-1389.2,-1203.6,-1380,-1203.3,-1380.2,-1196.5,-1389.5,-1196.8],[8,1309.4,-1146,1304,-1163.5,1324.3,-1169.7,1329.7,-1152.2],[2.5,94.9,1399.5,87.5,1401.4,86,1395.7,93.4,1393.8],[2.5,695.3,-1028.3,683,-1019.2,678,-1025.8,690.3,-1034.9],[15.5,1395.2,954.7,1381.5,956.8,1379.1,941.5,1392.9,939.4],[6,-1144.7,-358.5,-1144.4,-349.8,-1149.3,-349.6,-1149.6,-358.4],[16,-969.9,1364.4,-965.4,1365.3,-966.4,1369.8,-970.9,1368.8],[13.5,-1337.3,1360,-1368.4,1364,-1371.8,1338.9,-1381.4,1340.2,-1386,1305.8,-1345.2,1300.5],[23,-1323.5,-412,-1325.9,-425.7,-1311.5,-428.2,-1309.1,-414.5],[2.5,1173.6,256.6,1177.6,256.8,1177.3,261.6,1173.3,261.4],[7.25,1145.8,1314.1,1154.9,1317.8,1153.2,1322,1144.1,1318.4],[4,-1009.2,861.1,-998.2,873.6,-1005.3,879.8,-1016.3,867.3],[5,1391.6,-1233.4,1394.8,-1218.7,1390.6,-1217.7,1387.3,-1232.4],[2.5,-1269.1,-579.5,-1269.4,-585.7,-1261.7,-586,-1261.4,-579.8],[8,1297.1,1361.1,1281.7,1362,1281.4,1356,1296.7,1355.1],[2.5,1124.4,-409.1,1116.9,-405.7,1115.2,-409.4,1110.5,-407.3,1107.6,-413.5,1119.8,-419.1],[11.5,-1183.6,-572.8,-1192.3,-572.1,-1192.9,-579.7,-1184.3,-580.4],[14.25,1240.1,-1146.6,1243.3,-1148,1250.1,-1132.4,1247,-1131],[20,-1371.6,-356.5,-1396.1,-355.8,-1396.8,-382.2,-1372.5,-384.1],[3,963.8,-716.9,966.5,-712.5,957.5,-707,954.7,-711.4],[8,1223.7,-1087.7,1223.6,-1093.4,1236.1,-1093.5,1236.2,-1087.8],[12,-1221.8,-594.7,-1232.6,-594,-1233.1,-601.5,-1222.4,-602.3],[2.5,-1048.8,-926,-1055.7,-924.3,-1058.5,-936.2,-1051.7,-937.8],[6.5,-1151.9,-640.6,-1156.1,-639.8,-1156.7,-642.8,-1163.5,-641.6,-1164.8,-649.1,-1161.1,-649.7,-1160.7,-647.5,-1153.4,-648.8],[8,-1090.6,-626.4,-1090.1,-621.8,-1095.8,-621.2,-1096.3,-625.7],[4.5,-1387.8,-1299.7,-1378.7,-1296.1,-1379.9,-1293,-1389,-1296.6],[2.5,465.5,1361.9,474.2,1361.1,475.1,1371.1,466.4,1371.9],[5.5,871.1,1205.6,882.2,1214.4,878,1219.3,866.6,1210.1],[8.5,-1350.3,-1157.6,-1360.5,-1157.3,-1360.9,-1170.5,-1350.7,-1170.8],[15,-1251.6,-836.7,-1249.7,-828.2,-1257.2,-826.5,-1259.1,-835.1],[5,-1395.3,-1278.2,-1388.9,-1277.9,-1389.6,-1264.9,-1396,-1265.2],[6,-1395,395.1,-1402.2,396.8,-1403.8,389.9,-1396.7,388.2],[4,-1076.4,-1366.2,-1076.4,-1370.9,-1058.9,-1370.9,-1058.9,-1366.2],[8.5,1138.1,1038.7,1141.4,1056.3,1128.2,1058.7,1124.9,1041.2],[2.5,531,1077.8,537.3,1101.8,527.4,1104.4,521.2,1080.3],[15,1295.1,1194.3,1294.8,1191,1311,1190.1,1311.3,1193.1],[2.5,-677,-1270.1,-724.1,-1274.1,-720.9,-1310.4,-673.8,-1306.4],[14.75,-1219.1,-925.3,-1231,-923.4,-1232,-929.4,-1220.1,-931.3],[3,1166.3,-368.5,1173.3,-370.9,1174.7,-366.9,1167.7,-364.5],[2.5,210.8,1278.4,213.9,1278.2,214.4,1283.7,211.2,1283.9],[17,-1382.3,649.7,-1392.4,653.3,-1396.4,642.4,-1386.3,638.7],[20.5,-1202.3,933.3,-1184.5,939.1,-1187.6,948.4,-1205.3,942.6],[13.5,1087,1246.1,1041.5,1250.2,1041.5,1243.3,1066.2,1219.3,1085.7,1240.7],[17.5,-1357.1,553.3,-1384.9,565.6,-1395.2,542.6,-1367.3,530.3],[15,-1247.3,-817.1,-1245.2,-807.9,-1252.6,-806.2,-1254.7,-815.4],[13.5,1245.2,1009.3,1247,1024.2,1239.1,1025.2,1237.3,1010.3],[2.5,1251.7,198.9,1251.5,205.7,1247.2,205.6,1247.4,198.8],[18.5,1158.6,787.1,1165.8,797.6,1161,800.8,1153.8,790.4],[16.5,1328.6,982,1319.1,983.6,1316.6,969.5,1326.1,967.8],[2.5,731.3,-1152.9,734,-1149.9,723.8,-1140.7,721.1,-1143.7],[7.5,553,-1375.9,542.6,-1369.4,534.6,-1383.5,545.7,-1389.3],[7,-1214.8,-842.1,-1226.6,-839.5,-1228.3,-847.2,-1216.5,-849.7],[2.5,725.9,-928.2,729,-924.8,724.5,-920.6,721.3,-924],[3,1034.7,-584.2,1030.5,-580.3,1026.6,-584.5,1023.6,-581.8,1021.9,-584.1,1031.1,-591.9,1034.7,-590.2,1031.7,-587.5],[18.5,1255.5,955.4,1258.4,974.4,1251.1,975.5,1248.2,956.5],[3,-1379.1,-400.4,-1378.7,-394.5,-1384.4,-394.1,-1384.7,-400.1],[7.5,-1220.5,-579.8,-1230.3,-577.7,-1233,-590.2,-1223.2,-592.3],[4,-1022,880.1,-1016.2,877.5,-1014.4,881.5,-1020.1,884.1],[8.5,-1058.7,-521.4,-1065.8,-521.2,-1066.1,-533.7,-1059,-533.9],[4,1283.1,-760.2,1281.9,-766.8,1299,-769.9,1302.3,-752,1293.4,-750.3,1291.3,-761.7],[5,1056.5,1149.7,1065.3,1161.2,1060.5,1164.8,1051.7,1153.4],[5,1125.2,1099.9,1127.4,1105.7,1123,1107.5,1120.7,1101.6],[5,-1406.9,-576.6,-1408.1,-587.6,-1390.6,-589.5,-1390,-584,-1369.2,-586.3,-1368.2,-577.2,-1361.9,-577.9,-1361.2,-571.9,-1370.4,-570.9,-1366.6,-535.9,-1376.8,-534.8,-1378.3,-548.7,-1390.6,-547.3,-1394,-578],[2.5,1073.6,-491.1,1076.6,-491.5,1077.3,-485.7,1074.3,-485.4],[2.5,-966.5,-439.5,-970.7,-439.9,-970.3,-443.9,-966.1,-443.4],[2.5,-902.5,946.7,-898.8,945.1,-895.7,952.3,-899.4,953.9],[2.5,934.1,-700.5,937.3,-695.7,929.6,-690.6,926.4,-695.3],[8,1197.7,1318.3,1190.6,1325.8,1187.9,1323.2,1195.1,1315.8],[7.5,1283.1,-983.8,1289.3,-972.9,1282.1,-968.9,1275.9,-979.8],[7.5,-1038.5,-443.6,-1026.1,-442.9,-1026.4,-438.3,-1038.8,-439.1],[2.5,-1379.9,-654.9,-1373.8,-655.2,-1373.5,-649.3,-1379.6,-649],[7.5,-1108.6,-659.6,-1102.1,-660.4,-1101.3,-654.1,-1107.8,-653.4],[14,-992.8,-633,-991.7,-624.7,-1003.7,-623.1,-1004.9,-631.4],[2.5,818.3,1284.2,825.5,1288,823.3,1292.3,816,1288.5],[2.5,1205.1,1374.3,1219.9,1376.6,1218.3,1387.3,1203.4,1385.1],[2.5,949.9,966,954.2,964.7,957,974.2,952.7,975.4],[2.5,-939.2,872.8,-944.6,865.9,-941.9,863.9,-936.5,870.8],[11,-1251.6,-969.9,-1250.8,-964.9,-1258.6,-963.6,-1259.4,-968.6],[15,-1327.5,642.6,-1326.1,646.3,-1334.2,649.4,-1335.6,645.7],[2.5,545.7,-1114,548.5,-1115.6,552.4,-1108.7,549.5,-1107.2],[12.5,-1385.9,1189.5,-1381.1,1188.6,-1379.9,1195,-1384.7,1195.9],[5.5,-1205.4,-293.9,-1204.1,-285.7,-1215.3,-283.9,-1216.6,-292.1],[6.5,-1357.4,-1350.8,-1362.3,-1344.8,-1366.2,-1347.9,-1361.3,-1354],[7.5,-1146.5,-624.1,-1145.4,-613.8,-1152.6,-613,-1153.7,-623.3],[2.5,-1134.1,1044.9,-1136.4,1054.9,-1146.4,1052.6,-1144.1,1042.6],[6,-1223.7,1229.3,-1209.8,1241.6,-1217.9,1250.6,-1231.7,1238.3],[5,-899.3,1315.1,-882.5,1316.2,-883.2,1326.5,-900,1325.5],[3.5,1044.4,1163.7,1036.7,1170.4,1032.7,1165.9,1040.3,1159.2],[2.5,-1158.5,-418.2,-1148.2,-417.6,-1148.7,-409.7,-1159,-410.3],[3.5,976.1,-604.9,969.2,-611.1,975.4,-616.9,981.2,-610.8],[3.5,-453.1,-1321.3,-449.4,-1320.9,-449.8,-1317.9,-453.5,-1318.4],[10,-1136.7,-283.9,-1136.6,-288.7,-1132.5,-288.5,-1132.6,-283.7],[3,-1201.8,-1363.6,-1192.6,-1363.3,-1192.9,-1356,-1202,-1356.3],[14.5,1311.7,1184.2,1294.6,1184.5,1294.5,1179.1,1311.6,1178.7],[3,1014.2,1056.8,1021.5,1063.3,1017,1068.3,1009.7,1061.8],[6,-1193.5,-263.6,-1209.9,-261.6,-1210.7,-267.4,-1194.2,-269.4],[11,-1341.6,674.2,-1344.8,666.7,-1335.7,662.9,-1332.5,670.5],[3,1285.2,-254.6,1279.1,-251.6,1276.7,-256.4,1282.8,-259.4],[16,-1230.3,-730.8,-1245.6,-726.2,-1248,-734.2,-1232.7,-738.8],[11,1103.2,1220.3,1087.3,1233.2,1082.7,1227.5,1098.6,1214.6],[5.5,1048.9,1175.4,1050.6,1178.1,1046.8,1180.3,1045.2,1177.6],[4.5,-1152,-457.7,-1146,-457.3,-1146.2,-454.8,-1152.2,-455.1],[2.5,-1327.7,1038.3,-1323.3,1037.7,-1322.7,1041.6,-1327.1,1042.3],[12,1416.9,-236.5,1424.5,-240.1,1433.9,-220.6,1426.7,-217.2,1424.4,-222,1420.7,-220.2,1423,-215.4,1416.1,-212.2,1413.7,-217.2,1411.6,-216.2,1414,-211.2,1407.5,-208.2,1405.3,-212.9,1400.7,-210.8,1402.7,-206.6,1396.5,-203.7,1394.5,-207.8,1391.9,-206.6,1394.1,-201.9,1387.6,-198.8,1385.5,-203.3,1382.6,-201.9,1384.7,-197.5,1377.2,-194,1374.3,-200,1373.4,-199.6,1370,-206.6,1371,-207,1370.2,-208.8,1369.2,-208.3,1367.6,-213.6,1366.5,-213,1362.8,-220.7,1364,-221.2,1361.1,-227.2,1359.9,-226.6,1356.6,-233.4,1357.9,-234,1356.6,-236.5,1363.3,-239.7,1376.8,-211.4,1380.8,-213.2,1378.3,-218.3,1384.9,-221.4,1387.1,-216.7,1389.7,-217.9,1387.4,-222.6,1393.7,-225.6,1396,-220.8,1400.5,-223,1398.2,-227.7,1403.7,-230.3,1405.8,-226,1408.5,-227.3,1406.5,-231.6,1413.4,-234.9,1415.2,-231.3,1418.6,-232.9],[10.5,1383.3,1226,1372.3,1226.9,1370.9,1210.2,1381.8,1209.2],[10.5,-1135,-650.7,-1134.5,-646.4,-1146.1,-645.1,-1146.5,-649.4],[6,-1180.1,-472.7,-1169.2,-472.3,-1169.5,-465.2,-1180.3,-465.6],[6,-1124.6,1125.5,-1128.5,1145,-1139,1142.9,-1135.1,1123.4],[5.5,1151,1055.1,1143.9,1056.5,1141.7,1046.2,1148.9,1044.7],[3.5,-936,782.3,-934.6,791.3,-948.9,793.6,-950.4,784.7],[4,-954.6,-774.2,-978,-780.5,-974.9,-791.7,-951.5,-785.4],[10,-1329.3,571.2,-1320.7,567.8,-1316.2,579.1,-1324.8,582.6],[8,1177.6,930.8,1181.3,942.6,1165.5,947.5,1162.5,937.6,1174.7,933.9,1174.1,931.9],[11.5,1097.5,-1003,1102,-1005.2,1108.5,-992.2,1111.6,-993.8,1115.8,-985.3,1108.1,-981.5],[16.5,1048.8,-979.5,1059.2,-960.7,1055.3,-958.6,1044.9,-977.4],[19,1175,760.4,1183.8,771.4,1180.4,774.1,1171.6,763.1],[9,473.5,-1343.8,477.1,-1334,467.1,-1330.2,465.3,-1335.2,462.8,-1334.3,465.2,-1327.8,457.5,-1325,453.3,-1336.3],[4,928.3,1102.8,933.3,1107.8,931.2,1110,926.2,1105],[2.5,1180,97.1,1181.5,101.5,1172.9,104.6,1171.3,100.2],[5.5,-1314.7,568,-1309,581.1,-1314,583.3,-1319.7,570.2],[7,-1079.9,-1354.1,-1080,-1358.6,-1061.5,-1359.1,-1061.3,-1354.6],[2.5,-48.5,1116.1,-40.3,1124,-47.4,1131.5,-55.7,1123.5],[2.5,-1272.8,1303.7,-1261.2,1321,-1267.8,1325.3,-1279.4,1308.1],[4.5,-1195.8,-462,-1210.4,-458.6,-1211.5,-463.3,-1196.9,-466.7],[5.5,1371.1,770.8,1362.8,772.1,1360.4,757.6,1368.6,756.2],[7,-1190.5,-416.2,-1184.6,-416.5,-1184.2,-408.6,-1190.1,-408.3],[12.5,-1227.4,-722.2,-1243,-717.8,-1245.1,-725.4,-1229.6,-729.8],[2.5,1370.6,246,1371.8,249.5,1367.6,250.9,1366.4,247.5],[2.5,1102.9,984.9,1104,988.6,1100.8,989.5,1099.8,985.8],[7.5,-1152.8,-381.1,-1145.6,-381.8,-1144.8,-372.8,-1151.9,-372.1],[2.5,-1310.8,-1348.8,-1306.2,-1348.2,-1306.8,-1343.9,-1311.4,-1344.5],[5.5,-1148.5,1115.5,-1152.1,1133.2,-1162.1,1131.2,-1158.5,1113.5],[10.5,-1306.6,677.5,-1326.2,683.9,-1334.6,658.5,-1315,652.1],[9.5,-1205.8,-1316.3,-1210.2,-1316.2,-1210.5,-1327.2,-1206,-1327.2],[2.5,1245.5,301.3,1245.9,305.7,1237.5,306.5,1237.1,302.1],[9.5,-1171,-582.2,-1164.9,-582.6,-1164.2,-572.9,-1170.3,-572.4],[11.5,-1104.7,-510.8,-1113,-510.5,-1115.7,-520.9,-1104.7,-522.5],[11.5,-1147.2,-655.1,-1144.5,-655.4,-1143.9,-649.7,-1146.5,-649.4],[9,-1147.6,-247.2,-1143,-247.7,-1142.1,-239.3,-1146.8,-238.9],[3,903.7,1108.3,913.5,1117.7,910.5,1120.8,900.6,1111.4],[5,1324.9,-1255.7,1315.5,-1252.5,1314.3,-1256,1323.8,-1259.1],[16.5,1287.4,974.1,1289.5,986,1279.3,987.7,1277.3,975.9],[4.5,1191.7,226.3,1193.7,244.8,1181.6,246.1,1179.6,227.6],[9,1358.8,377.6,1345.8,379.7,1338.6,341.3,1353.2,338.9],[3,57.1,1302.7,61.6,1301.3,63.8,1308.4,59.3,1309.7],[24,557.5,-1337.5,549.9,-1350.4,601.4,-1380.4,618.4,-1351.6,562.9,-1319.4,553.5,-1335.2],[3.25,-1367.9,404.6,-1366,413.4,-1370.3,414.4,-1372.3,405.6],[7,-1231.7,-1327.1,-1228.1,-1326.9,-1228.7,-1314.9,-1232.3,-1315.1],[2.5,-1195.8,-1328.8,-1191.1,-1329,-1190.8,-1324.2,-1195.6,-1323.9],[8.5,-1155.2,-627.6,-1153.6,-610.9,-1164.4,-609.9,-1166,-626.5],[6,-1127,-467.1,-1126.4,-457.9,-1130.1,-457.6,-1130.8,-466.9],[10,1326.1,966.9,1316,968.7,1313.5,955,1323.6,953.2],[6,225.6,1328.9,229.5,1329.3,229.2,1333.6,225.2,1333.2],[6,-1081.1,-1310.2,-1096.3,-1310,-1096.4,-1315.3,-1081.2,-1315.5],[2.5,258.5,870.6,261.9,869.1,264.4,874.8,261,876.3],[5,1136.4,1088.7,1131,1091.3,1129.7,1088.5,1135.1,1085.9],[6.5,-1282.1,-1267.8,-1270.4,-1268.1,-1270.3,-1266.4,-1282,-1266.1],[4,829.7,1227,854.9,1246.2,843.4,1261.1,818.2,1241.8],[3.5,253.5,1313.1,250,1313.7,248.8,1306.6,254.6,1305.6,254.1,1302.5,257.4,1301.9,257.9,1304.7,264.2,1303.7,265.5,1311.1,262,1311.7,261.6,1309.4,253.1,1310.9],[6.5,1332.3,-1249.6,1344.7,-1253.3,1348,-1242.5,1335.6,-1238.8],[11,-1169.8,-365,-1170.1,-373.4,-1159.3,-373.8,-1159,-365.4],[2.5,254.2,1324.5,254.7,1328.4,240.3,1330.1,239.9,1326.1],[6,-1151.4,-660,-1159.6,-658.4,-1160.4,-662.4,-1155.9,-663.3,-1156.5,-666.4,-1152.8,-667.1],[12,-1199.4,-624.1,-1196.1,-614.7,-1204.1,-611.9,-1207.4,-621.3],[14.5,-1293.7,1223,-1290.5,1240.1,-1300.9,1242,-1304.1,1225],[3.5,1348,-911,1351.7,-912,1353.2,-907.1,1349.5,-906],[4,894.8,-815.2,904.4,-802.5,896.6,-796.7,887,-809.4],[6.25,1289.6,1314.4,1279.8,1314.4,1279.8,1310.2,1289.5,1310.2],[10.5,1388.3,1387.7,1387.5,1404.4,1384.6,1403.7,1379.2,1400.5,1380.4,1387.2],[4.5,-1197.8,-682.1,-1207.2,-679.7,-1209.5,-688.9,-1200.1,-691.2],[9.5,-1389.5,-1196.8,-1380.2,-1196.5,-1380.4,-1189.6,-1389.7,-1189.9],[11,917.9,1265.7,896.8,1272.6,889,1248.8,910.1,1242],[5,-902.4,1352.5,-897.9,1353.7,-899.3,1358.7,-903.8,1357.4],[4,-1219,993.8,-1212.3,996.2,-1213.7,1000.2,-1220.5,997.8],[2.5,-997.6,-1349.3,-988,-1351.9,-976.6,-1309.6,-986.3,-1307],[2.5,-925.4,1323.2,-919.4,1325,-921.3,1331.3,-927.3,1329.5],[12,1216.3,1291.8,1216.3,1297.2,1209.4,1297.2,1209.4,1291.8],[7.25,1386.6,-487,1373.5,-495,1376.8,-500.4,1389.9,-492.4],[15,1112.9,-1001.9,1116,-995.9,1111.7,-993.7,1108.7,-999.7],[10.5,-1346.5,-1061.4,-1331.6,-1061.1,-1331.8,-1051.8,-1346.7,-1052.1],[6,-1243.5,-1375.5,-1243.5,-1383.4,-1227.4,-1383.5,-1227.3,-1375.6],[2.5,586.1,-1062.7,589.4,-1058.3,586.1,-1056,582.9,-1060.3],[6,1059,1125.2,1068.3,1136.8,1054.8,1147.7,1045.5,1136],[3,-1036.5,864.5,-1024.5,864.4,-1024.5,872.8,-1036.5,872.9],[5,1230.5,-213.4,1222.7,-211.1,1219.2,-222.8,1227.1,-225.1],[5.5,1032.8,1119,1035.4,1122.5,1030.7,1126.1,1028,1122.7],[2.5,1257.7,735.5,1262.2,739.4,1260.5,741.4,1255.9,737.6],[8,-1302.1,-1261.3,-1298,-1261.1,-1298.2,-1258,-1302.2,-1258.2],[10,-1354,-1213.9,-1363.5,-1214.2,-1362.9,-1233.4,-1353.4,-1233.2],[5.5,1352,-791.4,1358,-792.2,1359.5,-781.6,1353.5,-780.8],[11.5,-1201.9,-1304.1,-1201.5,-1315.2,-1183.9,-1314.7,-1184.3,-1303.5],[14,-1259.2,-804.9,-1253.1,-805.6,-1252.6,-800.8,-1258.7,-800.1],[12.5,-1023.7,-647.2,-1039.5,-645.3,-1040.7,-655.2,-1024.9,-657.2],[14.5,1171.7,1119,1169.5,1109.8,1192.9,1104.1,1195.2,1113.3],[10,-1112.1,-250.8,-1112.3,-243.5,-1119.5,-243.7,-1119.3,-251],[3,63.1,1349.5,55.3,1351.2,53,1340.8,60.8,1339.1],[9.5,-1072.1,-316.1,-1077.6,-317.1,-1076.3,-324,-1070.8,-323],[10.5,-1145.6,-452.6,-1140.1,-452.2,-1140.7,-440.7,-1146.3,-441],[12,-1016,-636.8,-1008.2,-637.6,-1007.6,-632.2,-1009.3,-632,-1008,-619.5,-1014.2,-618.9],[5.5,-1300.2,1327.8,-1294.1,1344,-1304.7,1347.9,-1310.8,1331.7],[6,236.1,1368.4,216.7,1372.4,215.2,1365,234.5,1361],[11.5,1203.3,1128.4,1209,1158.8,1200.2,1160.5,1199.9,1158.7,1190.7,1160.4,1185.3,1131.7],[11,-1172.6,-803.5,-1171.2,-796.6,-1185,-793.9,-1186.4,-800.7],[2.5,1360.3,-525.1,1365.7,-532.1,1369.9,-528.9,1364.5,-521.9],[2.5,594.5,-1052.3,602.3,-1041.8,598.8,-1039.2,591,-1049.7],[14.5,-1286.1,-964.2,-1284.8,-956.6,-1298.4,-954.3,-1299.6,-961.9],[5,-1186.6,-724.6,-1182.1,-725.4,-1181,-719.5,-1178.7,-719.9,-1178.2,-717.2,-1185,-716],[2.5,-1374.2,348.1,-1381.4,349.1,-1382.3,342.7,-1375.1,341.7],[7.5,233.7,1349.8,212.7,1354.9,210.5,1346.1,231.5,1341],[8.5,-1059.9,-518.7,-1055.2,-518.4,-1055.6,-511.1,-1060.2,-511.3],[3,-1298.7,-1363.8,-1294.4,-1364.2,-1293.8,-1358.4,-1298.1,-1358],[5.5,-1067.9,-416.7,-1063.6,-417,-1063.3,-413.3,-1067.7,-413],[3,1391.8,-31.5,1373.9,-29,1370.3,-49.2,1387.4,-37.4],[10.5,1289.1,1345.6,1281.3,1346,1281.1,1341.7,1288.9,1341.3],[9.5,185.2,1328.5,190.4,1327.9,192.1,1341.8,186.8,1342.4],[4.5,-1202.1,-460.1,-1201.8,-456.4,-1198.7,-456.6,-1198.5,-454.6,-1209.5,-453.8,-1209.9,-459.6],[6,972.1,1036.9,975.5,1044,972,1045.8,968.5,1038.7],[5.5,-1085.1,-293.5,-1082.2,-293.7,-1081.4,-284.7,-1084.3,-284.4],[9,-1038.4,-445.7,-1037.7,-456.3,-1025.3,-455.5,-1025.6,-450.4,-1033,-450.9,-1033.4,-445.4],[6,-1151.9,-372.2,-1145.2,-372.1,-1145.4,-362.8,-1152,-362.9],[12,-1348.5,-1152.2,-1348.5,-1158.4,-1335,-1158.5,-1335,-1152.3],[7,-1259.8,-777.6,-1258.8,-773.3,-1273.9,-769.7,-1274.9,-774],[6,983.4,-813.6,960,-799.2,952.8,-810.8,976.2,-825.1],[15,1323.8,997.6,1326.2,1012,1315.7,1013.8,1313.3,999.4],[5,-1081.1,-1338.5,-1095.3,-1338.3,-1095.4,-1343,-1081.2,-1343.2],[2.5,-613.4,1335.7,-600.5,1336.1,-600.6,1339.4,-613.5,1339],[8,-1206.2,-1230.3,-1209.6,-1230.4,-1209.5,-1240.7,-1191.6,-1240.4,-1191.8,-1230.1,-1195.8,-1230.2,-1195.8,-1233.4,-1197,-1233.4,-1197.1,-1230.2,-1204.4,-1230.3,-1204.4,-1233.5,-1206.1,-1233.6],[2.5,-661.8,1318,-650,1320.7,-651.2,1326,-663,1323.4],[2.5,-843,1075.2,-837.2,1086.2,-841,1088.2,-846.9,1077.2],[12,-1164.1,-741.5,-1163.1,-732.9,-1171.9,-731.9,-1172.8,-740.5],[2.5,1256.4,-1345.6,1261.9,-1346.3,1263,-1338.7,1257.5,-1337.9],[7,1025.2,-942.6,1027.3,-937.6,1022,-935.5,1020,-940.5],[9.5,196.8,1262.7,186,1264,185.3,1257.8,189,1257.4,188.8,1255.6,185,1256.1,184.3,1250.6,195.1,1249.2,195.9,1255.2,192,1255.6,192.2,1257.4,196.1,1256.9],[6,1284,-1014.8,1274,-1010.5,1267.5,-1025.2,1277.5,-1029.5],[2.5,118.4,1379.1,123.8,1378.8,124,1381.8,118.6,1382],[10,1308.8,-1191.1,1311.2,-1183.8,1306.8,-1182.3,1304.4,-1189.7],[5.5,-1204.2,-708.1,-1220.6,-704,-1222.2,-710.3,-1205.8,-714.4],[4.5,-1391.2,1106,-1396.4,1107.2,-1398.9,1096.1,-1393.7,1094.9],[6,1203.1,-1089.9,1207.2,-1075.7,1196.9,-1072.8,1192.9,-1087],[5,-1311.7,-1281,-1308,-1281.7,-1307.5,-1278.9,-1311.2,-1278.2],[5.5,-1079.6,-1343.1,-1070.4,-1342.7,-1070.5,-1339.1,-1079.7,-1339.5],[7.5,1175.2,1277.4,1169,1281.5,1166.7,1278,1172.9,1273.9],[8.5,-1251.5,-710.7,-1250.4,-705.8,-1256.6,-704.3,-1257.7,-709.2],[9,1372.9,1159.6,1373,1162.6,1369.4,1162.8,1369.2,1159.7],[2.5,-72.8,1339.5,-68.4,1348.4,-84.6,1356.4,-89,1347.5],[5.75,1310.5,-1263.8,1311,-1260,1307.4,-1259.5,1306.9,-1263.3],[4,1189.8,-877.2,1192.1,-872.3,1186.5,-869.6,1184.1,-874.4],[12,505.3,-1366,486.1,-1361.3,483.6,-1371.2,502.9,-1375.9],[8.5,1240.3,-962.5,1232.7,-958.2,1225.9,-970,1233.6,-974.3],[3,1062.6,-560.7,1055.8,-557.1,1052.7,-562.9,1059.5,-566.5],[3.5,-1283,-1343.3,-1280.1,-1343.2,-1280.5,-1334.6,-1285.5,-1334.9,-1285.1,-1342.7,-1283,-1342.6],[8.5,1031.4,-744.1,1035.7,-736.9,1024.3,-730.1,1019.9,-737.3],[2.5,-804,-1402.3,-800.1,-1397.7,-804.5,-1393.9,-808.4,-1398.5],[3.5,1259,214.8,1268,214.1,1268.5,221.7,1259.6,222.3],[3,-1076.2,-275.2,-1070.9,-275.8,-1069.8,-265.4,-1075.1,-264.8],[18,1278.3,1075.4,1279.5,1085.3,1274.9,1085.9,1273.7,1076],[11.5,-1367.7,-1387.6,-1382.2,-1387.9,-1382,-1395.6,-1367.3,-1395],[3,-1081.1,-573.8,-1075.7,-573.5,-1076,-566.6,-1079.1,-566.8,-1078.9,-571.3,-1081.2,-571.4],[2.5,-651.5,-1287.7,-639.8,-1286.6,-641,-1274.5,-652.6,-1275.6],[9,857.7,1395.8,835.7,1369.7,867.1,1343.5,879.6,1365.1,867.5,1375.9,869.4,1378.2,876.3,1372.5,886.1,1384,871.6,1396.1,865.7,1389.1],[9.5,1356.3,-1275.6,1359.6,-1264.6,1354.9,-1263.2,1351.6,-1274.2],[7.5,-1164,-1254.5,-1175.6,-1254.5,-1175.6,-1261,-1164,-1261],[2.5,540.3,1077,546.8,1077.4,546.6,1080.7,540.1,1080.3],[11,1236.3,-1056.6,1237.9,-1051.9,1233.7,-1050.5,1232.1,-1055.2],[11.5,-1141.4,-1326.5,-1160.5,-1326.5,-1160.5,-1334.1,-1141.4,-1334.1],[9.75,-1134.7,-646.9,-1131.2,-647.6,-1129.9,-640.8,-1133.2,-640.1],[8,-1251.3,-627.9,-1260,-625.7,-1262.8,-636.2,-1254,-638.5],[7.5,-1243.8,-477.9,-1242.9,-470.2,-1251.3,-469.3,-1252.1,-477],[7.5,1257.3,1305.4,1247.1,1306,1246.2,1287.7,1256.4,1287.2],[5,-1240.7,-962.3,-1242.2,-972.2,-1238.3,-972.8,-1236.8,-962.9],[5,-1036.9,-483.3,-1036.5,-493.6,-1029.9,-493.4,-1030.3,-483.1],[16.5,1343.2,978.5,1333.7,980.1,1331.5,967.8,1341,966.2],[6.5,-1239,-1317.2,-1233.9,-1317.6,-1233.3,-1309.9,-1238.5,-1309.5],[13,-1046.4,-312,-1045.3,-317.3,-1030.6,-314.1,-1031.7,-308.9],[5.5,1061.5,1114.8,1057.7,1117,1052.2,1107.7,1056.1,1105.5],[26,-1066.3,1358,-1056.2,1357.1,-1055.3,1366.8,-1065.5,1367.6],[13.5,1385.9,1345.3,1370.2,1345.4,1370.2,1328.1,1385.8,1328],[7,-1244.5,-971.1,-1243.7,-966,-1250.8,-964.9,-1251.6,-969.9],[2.5,1047.1,-868.6,1050.1,-863.2,1047.4,-861.7,1044.4,-867],[5,1140,1082.6,1141.6,1085.5,1138.2,1087.4,1136.6,1084.4],[7,1226.5,-207.1,1229.4,-208,1231.5,-201,1234.9,-202,1237,-194.9,1230.6,-193.1],[8,-1120.4,-468.4,-1120.3,-464.9,-1125.6,-464.8,-1125.7,-468.2],[13.5,1004.4,1375.4,1004.6,1389.7,987.6,1389.8,987.5,1375.5],[8.75,-1185,-1230.9,-1190,-1230.9,-1190,-1243.1,-1185,-1243.1],[2.5,1069.6,-556.2,1066.1,-554.6,1062.5,-562.1,1068.8,-565.1,1071.5,-559.3,1068.7,-558],[4,1266.4,-482.8,1254,-480.1,1246.4,-514.6,1289.7,-524,1293,-509,1262.1,-502.3],[3,950.5,1052.4,953.2,1050.5,958.5,1057.8,955.8,1059.7],[2.5,678.5,-1328.8,681,-1323,673.9,-1320,671.4,-1325.8],[3,-1003.5,-911,-996.7,-911.9,-995.8,-904.3,-1002.6,-903.5],[10,-1275.4,-773.7,-1274.9,-770.3,-1283,-769.1,-1283.5,-772.5],[6,-1029.9,-1352.4,-1036.7,-1352.5,-1036.3,-1371.2,-1029.6,-1371.1],[7.5,-1175.4,-552,-1190.5,-550.1,-1192.6,-567.7,-1178.8,-569.4,-1177.7,-559.4,-1176.3,-559.5],[7.5,-1259.6,-1313.4,-1263.4,-1313.3,-1263.6,-1317.8,-1259.7,-1318],[14,1287.8,1223.6,1273.5,1224.4,1273.2,1218.5,1287.4,1217.7],[8.5,1263.8,-1029,1266.8,-1021.4,1252.2,-1015.6,1249.3,-1023.3],[7,1030.2,-943.4,1031.8,-939.7,1027.8,-938,1026.2,-941.6],[6,1048.7,1169.8,1041,1175.9,1037.1,1171.1,1044.9,1165],[2.5,1006,-728.7,1008.4,-724.4,1e3,-719.8,997.6,-724.1],[5,-1405.5,-1098.4,-1390.7,-1099.3,-1390.3,-1092.8,-1378.8,-1093.5,-1378.3,-1084.3,-1384.4,-1084,-1384.5,-1086.5,-1389,-1086.2,-1388.5,-1078.9,-1404.2,-1078],[13,1202.5,1244.3,1209.2,1243.9,1209.7,1251.2,1202.9,1251.6],[9.5,-1044.9,-512.1,-1051.9,-512,-1052,-524.1,-1045,-524.1],[5.5,1288.2,-914.3,1277.6,-907.9,1275.4,-911.5,1286,-917.9],[4,1033.5,-719.5,1036.3,-719.8,1036.9,-714.6,1034,-714.3],[5,1124.6,1095.6,1125.7,1099,1123,1099.9,1121.9,1096.5],[2.5,-1084.4,-1001.3,-1080.2,-998.8,-1083.3,-993.8,-1087.4,-996.3],[13,-1256.1,1085.8,-1253.1,1106.2,-1265,1108,-1268,1087.6],[4.5,1279.5,-1149.5,1281.2,-1145.5,1275,-1142.8,1273.3,-1146.7],[7,-1228.1,-1326.9,-1221.6,-1326.6,-1222.2,-1314.5,-1228.7,-1314.9],[10,1358.2,1276.3,1342.6,1277.6,1342.3,1273.7,1357.9,1272.4],[7.5,-1325.3,-876.1,-1324.7,-873.2,-1334.7,-871,-1335.3,-873.9],[6,-1196,-198.9,-1204.6,-191.5,-1208.9,-196.5,-1200.3,-203.9],[2.5,729.2,-971.4,720.5,-964.5,717.3,-968.5,726.1,-975.4],[6.5,-1217.5,-933.1,-1232,-930,-1233.7,-937.8,-1219.2,-940.9],[8,538.6,-1336,523.2,-1326.9,518.7,-1334.4,534.1,-1343.5],[10.5,-1351,-1315.5,-1345.5,-1315.2,-1345.9,-1308,-1351.4,-1308.2],[19.5,-1177,976.3,-1178.7,1008.6,-1189.4,1008.1,-1187.7,975.8],[2.5,1256.6,-599.1,1267,-598.8,1266.8,-592.6,1274.6,-592.4,1274.4,-586.4,1256.2,-587],[7,1328.4,-929.5,1324,-937.4,1327.4,-939.3,1331.8,-931.4],[6.5,1329.4,316,1335.7,355.9,1326,357.4,1319.7,317.5],[2.5,449.6,1280.2,457.6,1287.8,460.3,1285,468,1292.3,465.2,1295.1,471.1,1300.8,458.1,1314.3,444.4,1313.3,430.6,1300.1],[6.5,-1116,-591.2,-1122.8,-590.9,-1123.2,-599.8,-1116.4,-600.1],[2.5,-410.7,1358.8,-406.3,1359.2,-406.7,1363.4,-411.1,1363],[5.5,1380,-916.6,1379.6,-921.1,1385.7,-921.7,1386.1,-917.2],[11,-1050.9,-683.1,-1052,-688.3,-1048,-689.1,-1047,-683.9],[2.5,-646.4,-1292.3,-642.8,-1291.9,-643.3,-1286.9,-646.9,-1287.3],[3,994.6,1041.9,997.8,1046.4,992.4,1050.2,989.2,1045.8],[2.5,1068.2,921.6,1068.6,923.6,1062.7,924.8,1062.3,922.8],[9.5,-1121.2,-472.9,-1130.5,-472.4,-1131.1,-482.8,-1121.8,-483.4],[2.5,-606.2,-1173.2,-614.3,-1171.3,-615.4,-1175.8,-607.3,-1177.7],[11.5,1199.5,1350.2,1192.7,1361.7,1187.1,1358.5,1193.9,1346.9],[3.5,-643.4,1322.8,-636.8,1324.4,-637.8,1328.8,-644.4,1327.2],[2.5,1121.8,-512.1,1122.5,-507.6,1115.1,-506.4,1114.4,-510.9],[5,-1223.9,-491.7,-1221.8,-482.4,-1228.8,-480.8,-1231,-490.1],[4.5,-1111.3,1012.8,-1122.3,1012.6,-1122.1,999.8,-1111.1,1e3],[7.5,-1081.5,-400.9,-1077.5,-400.6,-1077.9,-396.1,-1081.9,-396.4],[2.5,-1347,-300.1,-1353.1,-300.5,-1351.4,-316.9,-1346.8,-313.9],[2.5,647.2,-1065.4,649.6,-1066.5,653.5,-1057.9,651.2,-1056.8],[14.5,-1337.1,632.1,-1346.6,635.2,-1351,621.6,-1341.5,618.6],[8.5,-1065.6,-599.4,-1059.7,-599,-1060,-592.6,-1066,-593],[2.5,1370.9,248.9,1372.7,252.8,1367.6,255.1,1365.8,251.2],[14.5,1362.9,1056.5,1364.8,1070.2,1360,1070.8,1358.2,1057.1],[2.5,1229.5,-904.6,1231.5,-900,1228.3,-898.7,1226.3,-903.3],[11.5,-1147.7,-676.5,-1147,-670.4,-1150.8,-669.9,-1151.6,-676],[5,1400.8,-293.3,1392,-290.6,1390.8,-294.5,1399.6,-297.1],[7,-70.6,1068.5,-65.7,1074.7,-68.1,1076.6,-73,1070.4],[7,-1176.1,-1310.9,-1176.2,-1315.8,-1162,-1316,-1161.9,-1310.5,-1165.5,-1310.5,-1165.5,-1306.7,-1170.8,-1306.7,-1170.8,-1311],[6.5,-1334,-866,-1333,-861.8,-1343,-859.4,-1344,-863.7],[34,1074.2,-878.7,1068.9,-887.8,1091.6,-900.9,1097.1,-891.3,1103.9,-895.3,1100.6,-900.9,1108.8,-905.7,1113.8,-897.2,1111.7,-895.9,1115,-890.3,1117.8,-892,1122.4,-884.2,1101.6,-872.2,1097.3,-879.6,1089.5,-875.1,1092.7,-869.7,1084.9,-865.2,1093.7,-850.2,1096.9,-852.1,1109.8,-830.2,1100.5,-824.9,1098.7,-828.1,1093.5,-825.1,1095.4,-821.9,1086.3,-816.6,1080.7,-826.2,1086.5,-829.6,1082.8,-835.8,1073.3,-830.3,1059.7,-853.5,1068.9,-858.8,1070.8,-855.6,1075.9,-858.5,1074,-861.7,1081.6,-866.1,1077.6,-872.9,1080.6,-874.6,1077.2,-880.4],[7,854.3,1225.1,866.6,1234.7,864.3,1237.7,852,1228.1],[2.5,-963,921.4,-955.1,918.5,-953.7,922.6,-961.5,925.4],[2.5,-1007.1,-956.3,-1004.6,-956.1,-1005.4,-947.7,-1007.8,-947.9],[12,-1259,-524.5,-1271,-522,-1272.9,-530.9,-1260.9,-533.4],[2.5,1162.2,-769.6,1216.6,-784.2,1218.1,-778.6,1158.6,-762.7,1157,-768.8,1162,-770.1],[2.5,-943.1,919.3,-943.5,923.3,-948.4,922.8,-947.9,918.8],[5,-1245,-1317.5,-1244.2,-1311.1,-1250.4,-1310.3,-1251.3,-1316.6],[5,308,1333.2,286.4,1337.4,284.7,1328.8,306.3,1324.6],[4.5,-1032,-1336.5,-1037.3,-1336.4,-1037.4,-1350,-1032.2,-1350],[3,1311.3,-1251.2,1315.1,-1251.8,1315.6,-1248.1,1311.8,-1247.6],[7.5,-1216.1,-783.6,-1226.8,-781.2,-1228.9,-790.6,-1218.2,-793],[13.5,1375.7,-654.2,1369.4,-652,1358,-683,1369.6,-687.2,1379.6,-660.2,1374.3,-658.3],[6,1336.4,-942.2,1341.7,-944.4,1348.9,-926.5,1343.6,-924.3],[11,-1259.9,-1396.1,-1265.4,-1392.4,-1269.9,-1399,-1264.4,-1402.7],[2.5,-614.9,-1326.5,-611.5,-1326.2,-611.9,-1321.8,-615.3,-1322.1],[11,1297.1,-946,1302.3,-935.9,1298,-933.6,1292.8,-943.8],[7.5,1352.1,1248.5,1336.1,1250.1,1334.8,1237.2,1350.8,1235.6],[6.5,-1271.8,-307.1,-1278.8,-296.8,-1297.7,-309.4,-1290.6,-319.8],[8.5,-1193.3,1222.4,-1175.1,1228.7,-1178,1236.8,-1191.5,1232.2,-1190.9,1230.5,-1195.6,1228.8],[16,1231.6,1050.9,1233.4,1061.8,1222.6,1063.6,1220.8,1052.7],[8,-998.5,-673.5,-997.1,-663.5,-1007.7,-662,-1009.1,-672],[7,-1156.4,-320.8,-1142.7,-322,-1142,-314.5,-1155.8,-313.3],[2.5,166.3,1027.1,170.2,1027.3,170,1031.5,166.1,1031.3],[2.5,971.5,1047.5,975.6,1053.1,961.9,1063.3,957.8,1057.7],[2.5,-502.8,-1223.2,-508.4,-1222.6,-508.7,-1225.4,-503.1,-1226],[8.5,-1094,-583.8,-1093.3,-575.4,-1098.3,-575,-1099,-583.4],[4.5,-9.9,607.5,-18.2,606,-17,599.4,-8.7,600.8],[7,1312.5,-223.5,1300.3,-217.1,1298.6,-231,1306.5,-234.8],[2.5,852.5,-843.2,840.4,-840.7,835.8,-862.2,847.9,-864.8],[16,962.8,1220,971.3,1227.3,964.1,1235.7,955.6,1228.5],[2.5,1272.4,711.7,1278.2,713.3,1276.4,719.5,1270.7,717.9],[7,1234.2,-1240,1237.5,-1229.8,1236.1,-1229.3,1237.4,-1225.4,1229.7,-1222.9,1225.1,-1237.1],[17.5,1104.8,1275.4,1084.8,1276.7,1084,1263.8,1103.9,1262.5],[5.5,1225.4,-1235.8,1227.2,-1230.5,1217,-1227.2,1215.3,-1232.6],[17,1284.5,1108,1276.7,1109.3,1272.8,1087.6,1280.5,1086.2],[5.5,1148.9,-1075.4,1142,-1079.6,1146,-1086,1152.8,-1081.8],[12,1286.7,1166,1271.5,1167,1271,1158,1286.7,1156.4],[11,1142.3,-1026.5,1152.9,-1005.6,1147,-1002.6,1136.4,-1023.5],[5.5,202.1,1332.2,203.1,1340.5,197.5,1341.2,196.5,1332.8],[10.5,1195.3,1125.8,1184.7,1128,1183.1,1119.8,1193.7,1117.7],[4.5,1147.8,1145.5,1152.7,1145.2,1152.9,1149.2,1148.1,1149.5],[7,1269.9,-1225.7,1281.8,-1229.5,1284.5,-1221,1272.6,-1217.2],[6.5,-1071.6,-645.9,-1070.6,-635.3,-1075.7,-634.8,-1076.7,-645.4],[2.5,1262.4,-850.7,1264.4,-846.4,1260.4,-844.5,1258.3,-848.8],[2.5,1151.1,-1263.3,1153.9,-1264.2,1155.9,-1257.6,1153.2,-1256.8],[6.5,-1015.5,-475,-1015.5,-478.2,-1007.3,-478.4,-1007.2,-475.2],[6,1246.1,1352.5,1236.2,1353,1235.9,1346.1,1245.7,1345.6],[2.5,864,-982.6,868.1,-983.1,869,-975.4,864.9,-975],[2.5,1062.7,-578.3,1063.4,-576,1055.1,-572.6,1051.1,-583.1,1060.7,-586.6,1063.5,-579],[5.5,943.4,1058.6,948.4,1065,945.2,1067.4,940.2,1061.1],[2.5,-1328.6,-521,-1331,-525.6,-1323.3,-529.6,-1320.9,-525.1],[2.5,-864.6,861.2,-861.7,865,-873,873.4,-875.9,869.6],[8,-1036.4,-526.9,-1036.4,-522,-1044.3,-522,-1044.3,-526.9],[9,1224.9,1354.3,1224.4,1346.5,1234.8,1345.9,1235.2,1353.7],[6,1207.2,-1224,1210,-1215.5,1200,-1212.3,1197.3,-1220.8],[2.5,-1002.4,-1326.1,-996.5,-1304.3,-1006.9,-1301.5,-1012.8,-1323.3],[2.5,842.9,979.7,831.2,983.9,827.6,973.9,839.3,969.7],[2.5,581.8,-1052.8,584.8,-1055,592.6,-1044.4,589.6,-1042.2],[2.5,1308.6,-462.7,1308.5,-452.9,1296.8,-452.9,1296.9,-462.9],[8.75,1297.5,-246.9,1301.3,-241.5,1296.7,-238.3,1292.9,-243.7],[9,1272.5,-980.5,1275.4,-975.4,1265.1,-969.6,1262.2,-974.7],[9,-1354.3,-1143.3,-1364.1,-1143.2,-1364.3,-1152.2,-1354.5,-1152.4],[2.5,1236.9,-264.7,1234.1,-258.6,1223.3,-263.4,1226.1,-269.6],[2.5,-965.7,934.7,-963.8,938.8,-973.5,943.3,-975.4,939.2],[11.5,1223.6,1299.4,1233.4,1298.9,1233.9,1307.5,1224.1,1308.1],[13,1302.7,-983.8,1292.5,-978.5,1286.5,-989.9,1296.6,-995.2],[2.5,1122.7,-743.4,1126.3,-744.8,1128.5,-738.8,1124.9,-737.5],[2.5,-1269.6,1330.2,-1266.9,1334.9,-1272.8,1338.3,-1275.5,1333.6],[3.5,1115.1,1218.7,1118.9,1227.4,1115.3,1229,1111.5,1220.3],[10.5,1226.4,1205.5,1227,1217.4,1219.8,1217.7,1219.2,1205.8],[2.5,1196.2,256,1196.2,263.3,1190.1,263.3,1190.2,256],[3,-1024.7,-1348.4,-1024.7,-1353.4,-1010,-1353.1,-1010.1,-1348.1],[3.5,1185.6,-361.8,1183,-360.4,1181,-363.9,1183.5,-365.4],[23,1290.9,646.9,1287.5,650.6,1283.1,646.8,1286.5,643],[5.5,953.2,1121.4,957.5,1126.3,953.3,1129.9,949.1,1124.9],[10,1295,1299.3,1278.3,1299.7,1278.2,1294,1294.9,1293.7],[2.5,-1370.1,-1357.9,-1379.2,-1356.6,-1381.3,-1370.7,-1372.3,-1372],[2.5,1189.1,256.3,1189.2,262.1,1178.8,262.3,1178.7,256.5],[6,-1315.7,579.8,-1307.6,598,-1313.3,600.5,-1321.4,582.4],[2.5,576,-1067.6,582.9,-1058.2,579.3,-1055.6,572.4,-1065],[14.5,-1230.8,-441.9,-1245.5,-439.8,-1247.1,-450.6,-1232.4,-452.8],[2.5,-1184.4,-590.4,-1177.1,-591.2,-1175,-571.7,-1182.3,-570.9],[9.5,-1022.3,-636.6,-1037.2,-635.4,-1037.8,-641.9,-1022.9,-643.2],[19.5,1380.3,1089.6,1371.5,1090.6,1369.2,1072,1378,1070.9],[2.5,-1050.3,-974.9,-1046.6,-975.1,-1045.4,-955.1,-1052.5,-954.7,-1053.4,-969.9,-1055.7,-969.8,-1056.3,-980.8,-1050.6,-981.1],[3.5,-1038.5,845,-1034.4,842.7,-1030.9,849.1,-1027,846.9,-1024.4,851.4,-1030.5,851.6,-1037,847.7],[3,983,-1194.1,987.7,-1187.5,983.6,-1184.6,978.9,-1191.2],[2.5,-633.7,-1277.5,-628.1,-1277,-628.7,-1270.8,-634.3,-1271.3],[3.5,1371.7,880.1,1375.5,879.6,1376,883.1,1372.2,883.6],[15,1389,1325.4,1368.1,1326.2,1367.5,1309.5,1388.4,1308.8],[3,-1303.1,-660.2,-1299,-661.2,-1296.3,-650.5,-1300.4,-649.5],[9,-1374.1,-1232,-1382.9,-1232.5,-1382.3,-1242.6,-1373.5,-1242.1],[5,-1375.6,-1325.9,-1367.2,-1321.6,-1371.2,-1313.7,-1379.6,-1317.9],[3.5,1230.3,1211.4,1236,1211.1,1236.3,1217.4,1230.6,1217.6],[14.5,1294.9,1015,1297.2,1030.5,1287.1,1031.9,1284.8,1016.5],[9.5,-1241.9,-940.6,-1236.5,-920.6,-1250.6,-916.9,-1256,-936.8],[4.5,1350.1,-1224.8,1352.1,-1218.5,1347.4,-1217,1345.3,-1223.3],[15,-1221.4,-1333.6,-1228.4,-1333.6,-1228.4,-1347.6,-1221.4,-1347.6],[6,973.5,1110.9,976.7,1107.4,981,1111.2,977.8,1114.7],[8,-1119.3,-1334.8,-1119,-1344.5,-1100,-1343.8,-1100.3,-1334.2],[4,1215.2,260.1,1226.4,260.4,1226.2,269.3,1214.9,268.9],[5,1286.2,-1233.5,1298.6,-1237.2,1301.9,-1226.5,1289.5,-1222.8],[14,989,-780.2,953.6,-760.3,943.7,-777.8,979,-797.7],[6,1239,1368.5,1228.1,1364.2,1229.4,1357.2,1240,1359.5],[9.5,-1339.2,1156.3,-1353.9,1158.3,-1355.3,1149,-1340.6,1146.9],[2.75,874.5,1153.6,879,1157.8,876.5,1160.5,871.9,1156.3],[7,1294.2,-1010.8,1295.8,-1007.7,1287.9,-1003.8,1286.4,-1006.9],[3,1395.8,270.9,1376.2,277.2,1373,267.2,1392.6,261],[5.25,91.9,1240.2,101,1260.4,92.2,1264.3,83.1,1244.1],[9.5,-905.7,1339.1,-894.6,1342.2,-897.7,1353,-908.8,1349.9],[3.5,1169.1,-345.7,1161.7,-343.3,1156.4,-359.6,1163.8,-361.9],[2.5,1076.8,-678.8,1078.7,-673,1071.9,-670.7,1070,-676.5],[63.5,1400.1,715.7,1372.5,719.1,1367.7,659.4,1395.7,658.1],[5.5,-1389.1,1117.4,-1386.6,1127.4,-1396,1129.8,-1398.5,1119.8],[2.5,-1308.8,685.1,-1305.6,693.6,-1309.8,695.1,-1312.9,686.6],[7.5,1360.4,531.7,1364.1,531.8,1364,538.2,1360.3,538.1],[8.5,-1311.2,-734.4,-1303.4,-712.6,-1315.2,-708.4,-1322.9,-730.2],[4.5,196,1326.4,202.4,1325.5,203.3,1332.2,197,1333.1],[2.5,-962.6,-499.8,-961.6,-504.5,-957.6,-503.6,-958.6,-498.9],[7,-1076.9,-501.8,-1079.1,-483,-1083.2,-483.5,-1082.3,-490.7,-1090.6,-491.7,-1089.3,-503.2],[5,1212,-965.8,1218.5,-953.4,1207.5,-947.6,1201,-960.1],[9,-1180,-332.9,-1179.3,-320.6,-1184.9,-320.3,-1185.6,-332.6],[8,-1212.3,-1369,-1211.8,-1381.1,-1195.1,-1380.4,-1195.6,-1368.2],[9,1331.2,-960.1,1319.7,-954.1,1316.2,-960.7,1327.7,-966.6],[3.5,450.8,-1319.1,440.6,-1312.7,434.4,-1322.4,444.6,-1328.8],[16,1372.1,1388.6,1355.8,1387.5,1356.8,1372,1373.1,1373],[9.5,1348,-1280,1349.7,-1280.5,1353,-1269.6,1347.6,-1268,1345.5,-1275.1,1349.1,-1276.2],[7,-1203.5,-226.9,-1194.7,-227.6,-1194.3,-221.4,-1203,-220.8],[10,-1325,695.9,-1323.4,700.3,-1337.4,705.2,-1339,700.8],[2.5,1237.2,206.6,1237.9,210.5,1231.8,211.8,1231,207.8],[4,1367.4,-887.4,1377.8,-889.4,1380.1,-877.3,1374.5,-876.2,1374,-878.7,1369.2,-877.8],[10,1181.6,1305.4,1176.8,1309.1,1173.3,1304.6,1178.1,1300.9],[12,1309.9,1171.4,1302.4,1171.8,1302.1,1166.8,1309.6,1166.3],[13.5,1031.1,1320.8,1007.8,1322.3,1006.9,1308.8,1030.2,1307.3],[7.5,-1079.2,-342.7,-1075.2,-342.4,-1075.7,-335.8,-1079.7,-336.1],[5,-96,1388.8,-127.3,1400.4,-132.5,1386.6,-101.1,1375],[10.5,1261.1,-985.3,1263.7,-986.7,1268.1,-978.7,1265.4,-977.3],[3.5,1385.9,-977.1,1362.9,-972.4,1361.3,-980.2,1384.2,-985],[10.5,-1297.6,-745.7,-1311.6,-741.8,-1314,-750.2,-1300,-754.2],[12,1150.4,1376.4,1153.7,1377.1,1152.8,1381.1,1149.5,1380.3],[6,1344.5,1178.9,1345.4,1190.7,1338.5,1191.2,1337.7,1179.3],[7,1392.9,-274.1,1384.1,-271.9,1380.6,-286.4,1389.4,-288.5],[8.5,1328.2,-1280.1,1331.9,-1281.2,1333.6,-1275.7,1329.8,-1274.6],[11.5,-1330.2,-1270.8,-1322.6,-1270.4,-1322.9,-1262.8,-1330.5,-1263.1],[6.5,1396.1,-1362,1397.9,-1351.5,1384,-1349.1,1382.9,-1355.7,1380.2,-1355.2,1379.5,-1359.3],[2.5,1223.9,42.4,1236.6,45.7,1235.5,50,1222.8,46.6],[2.5,1077.4,-318.8,1082.6,-317,1083.7,-320.1,1095,-316.1,1091.3,-305.6,1074.8,-311.3],[2.5,-1233.9,1370.4,-1230.9,1370.2,-1230.6,1373.8,-1233.7,1374],[2.5,385.9,1277.3,369.1,1281.5,367.1,1273.6,383.9,1269.5],[6,1135.4,1076.6,1140.1,1082.5,1136.2,1085.6,1133.8,1082.6,1135.8,1081,1133.5,1078.1],[16,1150.2,821.9,1154.6,826.6,1151.4,829.6,1147,825],[2.5,-847.1,1145.2,-845.3,1149.2,-851.2,1152,-853.1,1148],[5,-1148.3,-200.6,-1143,-201.1,-1142.5,-196.9,-1147.8,-196.4],[2.5,-91.8,527.2,-85.4,528.1,-86.5,535.9,-92.9,535],[4,346.3,1367.8,321.6,1371.7,320.1,1361.7,344.8,1357.8],[8.5,-1160.3,-1357,-1160.2,-1360.5,-1147.1,-1360.1,-1147.2,-1356.6],[6.5,-1064.1,-408.3,-1055.2,-407.8,-1055.7,-400.4,-1064.5,-400.9],[4,1335.3,-337.8,1340.1,-336.8,1339.3,-332.5,1334.5,-333.5],[13.25,-1312.9,686.6,-1309.8,695.1,-1315.5,697.2,-1318.6,688.7],[18,-1335,-181.5,-1348.7,-178.6,-1355.9,-211.3,-1342.2,-214.2],[8.5,-1383.3,-1127.3,-1392.4,-1126.7,-1393.1,-1135.9,-1383.9,-1136.6],[18.5,1083.9,1329.6,1084.6,1344.9,1076.7,1345.3,1076,1330],[15,1379.9,1153.2,1388,1152.6,1388.9,1164.8,1385.7,1165.1,1386,1168.7,1381.1,1169],[3,35.9,1186.1,38.5,1191.5,22.9,1199.1,20.2,1193.7],[8,-1181.4,910,-1199.2,904,-1195.5,893.3,-1177.7,899.3],[2.5,-1214.2,1026.1,-1210.2,1026.5,-1210.9,1034.4,-1214.9,1034],[9,-911.3,1358.8,-904.7,1360.7,-908.5,1374.2,-915.1,1372.3],[13,-1326.9,617.1,-1323.1,626.4,-1327.1,628,-1330.9,618.7],[9.5,1025,1265.7,1026.5,1279.4,1016.6,1280.5,1015.2,1266.7],[6.5,-1251.8,-1301.7,-1245.7,-1302.7,-1244.8,-1297.7,-1251,-1296.7],[7.5,-1194.5,-585,-1203.3,-583.8,-1204.1,-590.3,-1197.2,-591.2,-1196.6,-586.7,-1194.8,-587],[2.5,-988.4,-269.3,-987.3,-279.1,-973.2,-277.5,-974.3,-267.8],[2.5,-1375.2,-604,-1368.5,-604.3,-1368.3,-600.2,-1375,-599.9],[11.5,-1208.7,-555.7,-1204.3,-541.3,-1217.1,-537,-1219.6,-552.7],[9.5,1164.2,963,1171.3,962.1,1172.5,972.5,1165.3,973.3],[12.5,1203.9,1353.4,1197.6,1363.6,1193.8,1361.3,1200.1,1351.1],[3,1318.2,152.2,1309,153.4,1307.9,144.1,1317,143],[12.25,-1140.5,-638.4,-1139.4,-628,-1149.9,-626.8,-1150.4,-631.8,-1154.2,-631.4,-1154.8,-636.8],[4,-946.5,892.8,-938.9,908.6,-946.9,912.5,-954.5,896.7],[9,1253.5,1335.5,1250.5,1335.5,1250.5,1327.6,1253.5,1327.6],[13.5,1201.4,1056.9,1203.2,1067.5,1194.2,1069,1192.3,1058.4],[2.5,-1342.8,-594,-1337.1,-594.4,-1336.7,-588.5,-1342.5,-588.2],[9.5,-1141.9,-248.3,-1135.2,-249,-1134.2,-238.9,-1140.9,-238.2],[6,1413.5,596.9,1373.1,602.9,1366,556.2,1406.4,550.2],[4,1267.2,-1116.7,1259.6,-1129.1,1266.2,-1133.1,1273.8,-1120.7],[2.5,-918.4,808.5,-915.6,813,-921,816.4,-923.8,811.9],[13.5,1137.7,1316.5,1126.2,1312.6,1128.7,1305.2,1140.2,1309],[8,-1161.8,-314,-1156.6,-313.7,-1157,-309.1,-1162.2,-309.5],[9.5,1352.4,-1145.3,1341.2,-1141.7,1339.2,-1147.9,1340.4,-1148.3,1337.7,-1156.6,1342.7,-1158.2,1340.8,-1163.9,1335.5,-1162.3,1331.4,-1175.2,1342.8,-1177.9,1343.4,-1176.1,1346.2,-1177,1347.4,-1173.2,1351.3,-1174.5,1352.4,-1171.1,1357.4,-1172.7,1363,-1155.5,1365.5,-1156.3,1367.5,-1150.1,1355.7,-1146.3,1352.2,-1157.1,1348.9,-1156.1],[9.5,-952.4,1332.1,-945.9,1334,-947,1338,-953.5,1336.2],[12,-1182.3,-873.6,-1178.8,-859.3,-1186.9,-857.3,-1190.4,-871.6],[2.5,-972.9,-1293.9,-972.3,-1290.2,-978.3,-1289.2,-978.9,-1292.9],[7,1325.4,-995.1,1313.8,-988.2,1305.6,-1001.9,1317.2,-1008.7],[5,-1267.9,-1331.5,-1268.2,-1324.7,-1272.7,-1324.9,-1272.8,-1321.6,-1275,-1321.7,-1274.8,-1325,-1277.3,-1325.2,-1277,-1332],[6,-1370.2,-1349.6,-1363.4,-1344.5,-1377.8,-1325.2,-1384.7,-1330.3],[7,1074,1199.2,1077.9,1203.9,1070.8,1209.8,1066.8,1205.1],[7.5,-1204.4,-284.4,-1203.2,-276.2,-1213.4,-274.8,-1214.6,-282.9],[2.5,-663.1,-1343.1,-660.5,-1343.4,-660,-1337.8,-662.5,-1337.6],[10,-1091.2,-501.9,-1092.6,-483,-1100.6,-483.6,-1099.2,-502.5],[5,-1037.9,-470.5,-1038.1,-476.4,-1029.4,-476.6,-1029.2,-470.7],[14.5,-1327,-982.9,-1325.8,-977.3,-1330.2,-976.4,-1331.4,-981.9],[3.5,-1069.6,705.9,-1068.3,700.5,-1065.4,701.2,-1066.8,706.6],[13.5,1353.1,1229.5,1340.7,1229.9,1339.8,1214.7,1351.5,1213.6],[12,-1200,-860.2,-1210.2,-857.8,-1212.5,-867.5,-1202.2,-869.9],[2.5,1198.4,92,1196.8,78.4,1201.2,77.8,1202.9,91.4],[13.5,-1305.2,1303.8,-1302.1,1318.7,-1311.3,1320.5,-1314.4,1305.7],[4,1183.7,198.2,1190.5,196.9,1192.3,206,1185.4,207.3],[13.5,1335,1023.4,1325.5,1025.7,1322.3,1013.4,1331.9,1011],[3.5,916,1096.3,924.7,1104.2,922.8,1106.3,914.1,1098.5],[13,1215.5,1177.6,1224.7,1179.6,1222.9,1187.9,1220.2,1187.3,1220.9,1184,1214.4,1182.6],[9,191.9,1207.9,186.8,1208.7,185.1,1198.6,190.6,1197.7,191.2,1201.1,192.6,1200.9,192,1197.5,197.9,1196.5,199.6,1206.7,193.6,1207.7,193.1,1204.4,191.3,1204.7],[10.5,-1080.9,-515.9,-1080.6,-510.9,-1086.9,-510.6,-1087.2,-515.6],[10,-1190,990.3,-1190.4,1005.4,-1196.6,1005.2,-1196.2,990.1],[2.5,-28.9,1159,-18.6,1171.3,-23.4,1175.4,-33.8,1163.1],[9.5,-940.5,1365.8,-929.3,1369,-930.7,1374,-941.9,1370.9],[5.5,1358.3,357,1363.1,356.3,1364.5,365.3,1359.3,366],[16,1340.7,964.4,1331.2,965.5,1329.5,950.4,1338.9,949.3],[2.5,-627.3,-1232.8,-623.9,-1232.6,-624.1,-1228.6,-627.5,-1228.8],[3,1141.2,-1116.3,1145.4,-1111.5,1136.4,-1103.6,1132.2,-1108.5],[6.5,-1374.8,-1244.2,-1386.4,-1244.6,-1385.9,-1260.9,-1374.3,-1260.5],[7,-1073.8,-521.8,-1073.4,-517.1,-1079.9,-516.5,-1080.3,-521.2],[2.5,1374.8,-52.3,1378.9,-53,1379.7,-48.6,1375.6,-47.9],[6,1029.5,-744,1020.2,-738.7,1018.1,-742.3,1027.5,-747.5],[7,-1226.6,-1293.7,-1216.9,-1293.5,-1217,-1280,-1223.8,-1280.1,-1223.7,-1286.6,-1226.7,-1286.6],[2.5,-1345.4,-593.7,-1345.3,-589.6,-1352.8,-589.3,-1352.9,-593.4],[8.5,-1165.5,-1304.7,-1154.9,-1304.3,-1155,-1300.2,-1165.6,-1300.7],[2.5,-445.4,1349.3,-431.3,1353.7,-433.4,1360.5,-447.5,1356.2],[10,-1191.2,-790,-1203.9,-788.3,-1205.1,-797.7,-1192.4,-799.4],[5.5,1342.3,-1300.5,1343.6,-1294.5,1338.7,-1293.4,1337.4,-1299.4],[2.5,76.2,1379.1,77.8,1385,70.8,1386.9,69.2,1380.9],[15,-1121.6,-1387.3,-1131.6,-1388,-1131.6,-1401.4,-1121.7,-1401.1],[13.5,-1300.2,-755.2,-1314.3,-751.2,-1316.3,-758,-1302.2,-762],[2.5,1046.9,114.7,1036.4,128.9,1031.6,125.4,1042,111.2],[8.5,1314.1,-982.5,1320.8,-970,1315,-966.9,1308.3,-979.3],[8.5,207.1,1233.6,212.9,1232.3,214.1,1238.1,208.3,1239.4],[7,211,1317.7,192.9,1320.3,188.6,1291.5,199.2,1289.9,199.9,1294.4,207.4,1293.3],[5,-1127.4,-338.4,-1135.9,-338.1,-1136.2,-347.3,-1127.7,-347.6],[7.5,953.4,1100.2,944.8,1110.1,940.7,1106.5,949.3,1096.6],[14,1136.2,1321,1123.5,1316.6,1124.8,1312.9,1137.5,1317.3],[13.5,493.7,-1357.8,496.2,-1350.2,452.8,-1336.1,450.3,-1343.6],[4.5,975,1075.3,995,1092.6,990.5,1097.7,970.6,1080.4],[2.5,1141.5,39.6,1147.7,51.2,1136.1,57.4,1129.9,45.8],[4.5,1259.9,1363.8,1241.9,1365.3,1241.3,1357.8,1274.2,1355.1,1275,1365.4,1260.2,1366.6],[6,1120.7,1264.8,1122.7,1270.8,1112.8,1274.2,1110.7,1268.3],[4.5,1287.8,-221.3,1291.5,-221.7,1291.9,-218.4,1288.2,-218],[2.5,-805.7,1111.6,-794,1111.4,-793.9,1114.6,-805.7,1114.8],[12,1270.5,1286.1,1265.5,1286,1265.7,1278,1270.7,1278.1],[3.5,1042.4,-503.8,1029.1,-494.1,1023.9,-501.2,1037.2,-510.9],[11,-1301.4,-856.6,-1317.9,-852.2,-1319.5,-858.2,-1303,-862.6],[3.5,1248.6,191.2,1250.1,198.8,1245.3,199.7,1243.8,192.2],[11,-1273.3,-737.5,-1287.8,-734.1,-1290.3,-745.1,-1275.9,-748.4],[8.5,1285,-1185.7,1290.1,-1186.1,1290.5,-1181.2,1285.4,-1180.8],[10.5,-1261.6,-701.5,-1275.6,-698.1,-1277.7,-706.6,-1263.7,-710],[13.5,1372.3,1144,1353.7,1145.6,1351,1113.8,1369.7,1112.3],[6.5,1245.1,-959.1,1248.2,-953.5,1241.7,-950,1238.6,-955.5],[2.5,-1145.9,-123.5,-1141.6,-124.7,-1140.5,-120.8,-1144.8,-119.6],[10,1038.4,1392.1,1038.9,1398.1,1035.1,1398.4,1035.8,1407,1030.9,1407.4,1030.3,1398.8,1013.5,1400.1,1013,1394],[14,-1355.3,-404.6,-1366,-403.8,-1367,-417.1,-1356.3,-417.9],[2.5,-1076,1095.2,-1073.2,1095.8,-1077.5,1115,-1080.2,1114.3],[6,1072.2,194.6,1092,244.6,1071.8,252.5,1051.9,202.5],[17,-1355.1,-357.9,-1367,-358,-1366.8,-382.7,-1355,-382.6],[9.5,-1238.6,1175.5,-1235.7,1186.1,-1247.2,1189.3,-1250.2,1178.6],[13,1233.2,1086,1222.6,1087.3,1221.9,1081.5,1232.5,1080.2],[9,-1219.4,-1388.8,-1229.6,-1388.9,-1229.5,-1398.4,-1219.2,-1398.3],[6.5,-1240.6,-533.2,-1252.9,-529.4,-1254.9,-535.9,-1242.7,-539.7],[6,-1218,-432.5,-1227.8,-431.3,-1229,-441.2,-1219.2,-442.4],[5.5,-1113.7,-303.2,-1104.6,-303.9,-1103.8,-293.7,-1112.9,-293],[6.5,1368.5,1154.7,1374.9,1154.2,1375.3,1159.7,1368.9,1160.2],[7.5,1193.5,1316.8,1187.8,1322.2,1185.2,1319.5,1190.9,1314.1],[7.5,1176.9,-1037.8,1179.8,-1029.3,1173.7,-1027.3,1170.9,-1035.7],[2.5,1119.1,1161.2,1123,1160.9,1123.4,1166.8,1119.6,1167],[2.5,-1018.7,-994.7,-1016.3,-995.4,-1013.7,-987,-1016.2,-986.3],[22,-1375.4,-257.2,-1377.3,-265.6,-1357.6,-270.1,-1355.7,-261.8],[6,-1270.1,1276.5,-1259,1291,-1267.3,1297.2,-1278.4,1282.7],[7.5,1233.9,1197.3,1240.6,1203.9,1236.6,1207.9,1232.6,1203.9,1234.4,1202.2,1231.7,1199.5],[9.5,218.8,1385.6,221.7,1402,209.8,1404,207,1387.7],[3,1226.1,-782,1226.9,-778.8,1221.8,-777.6,1221,-780.8],[8,1349.4,-760.4,1338.4,-758,1335.4,-772.2,1346.4,-774.5],[11,1099.5,1259.9,1083.4,1260.7,1082.9,1251.4,1099,1250.6],[2.5,1252,-62.2,1259.7,-63.1,1261.9,-45.4,1254.2,-44.5],[2.5,1250.5,-261.6,1255.9,-261.8,1256.1,-253.8,1250.7,-253.7],[11.5,1172.2,-1023,1175.1,-1017.5,1165.4,-1012.2,1162.4,-1017.8],[8,-1343.4,-1334.6,-1337.7,-1334.3,-1338.1,-1325.5,-1343.8,-1325.8],[3,-1295.8,-421.6,-1284.2,-423.8,-1281.5,-409.6,-1293.1,-407.4],[4.5,1267.8,-876.1,1270.6,-872,1258.9,-864.1,1256.1,-868.2],[12.5,1239.9,-1241.6,1244.9,-1243.2,1250.1,-1227.6,1245,-1225.9],[6.5,1148.5,1122.2,1149.6,1125.1,1146,1126.4,1145,1123.5],[2.5,-1345.9,1074.9,-1338.8,1096.8,-1335.8,1095.9,-1332.2,1106.9,-1345.8,1111.3,-1356.5,1078.4],[11.5,1210,-1073.5,1208.9,-1080.7,1219.7,-1082.3,1220.8,-1075.1],[5.5,-1348.9,-1351.6,-1343.2,-1347.4,-1346.5,-1343.1,-1352.1,-1347.3],[7,1250.4,-1118.4,1255.6,-1120.9,1259.1,-1113.7,1254,-1111.2],[15.5,-1233.8,1272.7,-1221.1,1287.7,-1231.8,1296.5,-1235.1,1292.6,-1236.9,1294.1,-1233.6,1298,-1238.7,1302.3,-1243.4,1296.7,-1241.7,1295.2,-1244.3,1292.2,-1246,1293.6,-1251.3,1287.3],[2.5,-663.2,-1242.5,-653.2,-1243.5,-652.4,-1236,-662.4,-1234.9],[7,-1189.3,-392.1,-1185.7,-391.9,-1186,-386.4,-1189.6,-386.6],[2.5,-867.5,1327.9,-862,1329.1,-862.8,1332.5,-868.3,1331.3],[8,1183.7,1307.1,1189.4,1313.4,1185,1317.3,1179.3,1311],[6.5,-1229,-657.8,-1233.5,-657,-1235.5,-666.4,-1231.3,-667.6],[2.5,-1142.2,-1391,-1152.6,-1391.1,-1152.4,-1398.5,-1142.4,-1398.6],[4,-995.2,895,-980.6,887.6,-972,904.3,-968.8,902.6,-960.2,919.4,-971.3,925,-983,902.1,-987.6,904.4,-992.2,895.4,-994.4,896.6],[15,1080.6,1346.9,1081.1,1361,1050.5,1362,1050,1348],[3,-1317.3,-1360.6,-1309.7,-1360.2,-1309.9,-1355.5,-1312.7,-1355.6,-1312.8,-1353.5,-1317.6,-1353.8],[6.5,-1243.7,-966,-1243.3,-963.5,-1250.3,-962.3,-1250.8,-964.9],[5.5,-1106,962.6,-1125.8,966,-1127.5,956.2,-1107.7,952.8],[11.5,-1379.4,687.2,-1382.3,680,-1361.5,671.8,-1358.7,678.9],[4,-1196.6,-259.7,-1195.9,-249.6,-1203.6,-249.1,-1204.2,-259.2],[2.5,462.3,1324.1,462.4,1326.1,470.1,1325.7,470.6,1334.6,473.7,1334.4,474.4,1346.7,471.4,1346.9,471.9,1356.8,449.7,1358,449.4,1354.2,440.5,1354.7,439,1327.5,450.4,1326.8,450.2,1324.8],[7,-1152,1151,-1133,1160.8,-1137.6,1169.5,-1156.5,1159.8],[6,-1222.2,-1314.5,-1217.2,-1314.3,-1217.4,-1311.2,-1222.4,-1311.5],[3,1035.6,-592.9,1038.2,-594.2,1040.9,-588.7,1038.3,-587.4],[2.5,-1054.1,740,-1052.4,744.1,-1056.7,745.8,-1058.3,741.8],[11,-1136.8,-524.2,-1153.5,-524,-1153.9,-546.8,-1137.2,-547],[5,-1095.9,-571.4,-1095.2,-560.4,-1102.2,-560,-1102.8,-570.9],[6.5,-1171.9,-625.5,-1180.1,-624.2,-1181.5,-634,-1177.2,-634.6,-1176.7,-631.1,-1172.8,-631.6],[3,338,1276.4,341,1310.3,329.4,1311.3,326.4,1277.4],[8,1235.7,1030.3,1226.9,1031.5,1225.5,1021.3,1234.3,1020.1],[12,-1208.1,-806.7,-1203.5,-807.5,-1202,-798.8,-1206.5,-798],[3.5,922.5,1107,920.3,1109.2,911.3,1100.6,913.5,1098.3],[8,-1272.9,-1275.8,-1277.5,-1276.4,-1276.3,-1286.2,-1271.6,-1285.7],[8.5,-1267.7,-607.1,-1264.7,-595.2,-1268.8,-594.2,-1271.7,-606.1],[22.5,-1022.8,1324,-1022.3,1348.2,-1042.7,1348.6,-1043.2,1324.4],[2.5,1075.3,862.1,1085.1,872.7,1081.1,876.4,1071.3,865.8],[4.5,1112.4,-757.1,1156.1,-768.2,1157.6,-762.3,1114,-751],[17.5,-1209.2,-892.5,-1208,-887.2,-1215.8,-885.4,-1217,-890.8],[15,-1197.7,-761.8,-1196.3,-753.9,-1203.6,-752.6,-1205.1,-760.4],[10.5,-1316.4,-958.5,-1315.1,-952.5,-1330.1,-949.2,-1331.4,-955.2],[19.5,-1007.2,-601.9,-1004.5,-602.1,-1003.6,-590.4,-1006.3,-590.2],[4,-1295.4,-1375.3,-1295.8,-1364.5,-1311.5,-1365.2,-1311,-1375.9],[3,1068.9,1090.3,1072.6,1087.8,1079.4,1098.2,1075.6,1100.6],[9,-1111.4,-497.9,-1102.8,-497.4,-1103,-494.2,-1111.6,-494.7],[12.5,1151.8,1030.9,1150.6,1021.5,1167.3,1019.2,1168.6,1028.6],[2.5,1317.6,180,1314.1,171.5,1321.3,168.7,1324.7,177.2],[2.5,-962.1,-304.1,-958.3,-303.7,-959.5,-290.4,-963.3,-290.8],[24,1275.1,1058.8,1248.5,1065.1,1244.4,1047.8,1271,1041.5],[2.5,1255.9,737.6,1260.5,741.4,1255.5,747.3,1251,743.4],[3,69,1299.1,71.1,1306.1,63.8,1308.4,61.6,1301.3],[3,-1232.2,1366.2,-1230.9,1369.2,-1239.5,1372.9,-1240.8,1369.9],[2.5,-1361.6,-567.5,-1360.4,-559.9,-1363.6,-559.4,-1364.8,-567],[2.5,409.7,-1256.2,404.5,-1264.7,407.8,-1266.7,413,-1258.1],[7.5,221.3,1203,216.3,1203.8,214.6,1193.7,220.1,1192.8,220.6,1196.2,222.1,1196,221.5,1192.6,227.4,1191.6,229,1201.8,223.1,1202.8,222.6,1199.5,220.8,1199.8],[6,1379.7,-899.3,1361.4,-895.3,1359.9,-901.8,1378.3,-905.8],[15.5,-1201.2,-893.5,-1200.5,-888.8,-1208.1,-887.9,-1208.7,-892.5],[5.5,190.9,1361.6,171.2,1363.9,170.2,1355.5,189.9,1353.2],[13.5,-1321.6,-1197.7,-1322.1,-1186,-1331.3,-1186.4,-1330.8,-1198.1],[2.5,-935.2,920.5,-934.2,923.5,-941.1,925.8,-942.1,922.8],[12.5,1390.7,1362.9,1370.7,1363.5,1370.1,1346.5,1390.2,1345.9],[3,-1176,894.1,-1170.2,896,-1172.5,903,-1178.3,901.1],[2.5,999.8,-503.9,1003.5,-498.3,998.2,-494.7,994.5,-500.4],[9,-949.6,1324.4,-940.7,1325.8,-941.6,1332,-950.6,1330.7],[3,1348.9,749,1350.1,753.2,1345.8,754.4,1344.7,750.1],[7.5,-1298.2,-1258,-1290.8,-1257.7,-1291.1,-1251.9,-1298.4,-1252.2],[11,1210.1,1085.3,1211,1091,1199.8,1092.8,1198.8,1087.1],[2.5,1266.3,-844.2,1267.9,-840.5,1263.8,-838.7,1262.2,-842.4],[2.5,236.2,1231.5,239.4,1231.6,239.3,1234.7,236.1,1234.7],[7,1360.4,-721.2,1348.7,-716.6,1344.3,-727.6,1356,-732.3],[4,1151.5,275.3,1142.3,276.2,1140.3,256.5,1149.5,255.6],[2.5,931.9,-729,916.5,-719.6,912.9,-725.5,928.2,-734.9],[2.5,1078.5,-503.6,1075.2,-501.2,1071,-504.7,1069.8,-504.5,1064.9,-511.2,1070.1,-515.1],[3.5,919.9,1130.2,928.1,1138,923.9,1142.5,915.6,1134.7],[3.5,-1325,700.8,-1323.3,705.7,-1335.7,710,-1337.4,705.2],[2.5,1192,-270.4,1191.9,-278.6,1200,-278.7,1200.2,-270.5],[2.5,-1016.2,-984.1,-1013.4,-985,-1011,-977.7,-1013.7,-976.8],[5,1248.6,-916.6,1250.7,-913.4,1240.2,-906.7,1238.1,-910],[6,975.4,-825.9,952.5,-811.7,944.4,-824.6,967.3,-838.8],[5.5,-1195.6,-408.2,-1195.3,-400.7,-1207.7,-400.2,-1208,-407.7],[26.5,831.5,1367.7,844.4,1383.5,832.8,1392.8,820,1376.9],[4.5,-1380,-1315.9,-1373.8,-1313.5,-1375.7,-1308.5,-1381.8,-1310.9],[2.5,-988.7,-1294.9,-983.7,-1296,-982.5,-1291.1,-987.6,-1289.9],[2.5,1149.8,112.8,1151.3,116.9,1144.8,119.3,1143.3,115.2],[13.5,1223,989.4,1227,1014.6,1218.7,1015.9,1214.7,990.7],[9.5,-1366,-1247.2,-1355.5,-1247.3,-1355.4,-1242.5,-1365.9,-1242.3],[2.5,104.2,1053.4,107.3,1059.7,100.1,1063.2,97,1057],[10,1258.6,-1044.5,1264.9,-1048.1,1272.6,-1034.6,1266.4,-1031.1],[10,-1173,-847.7,-1186,-846,-1187.1,-854.3,-1174.1,-856],[11,-1151.1,-1343.9,-1146.1,-1343.7,-1146.4,-1334.8,-1154,-1335,-1153.8,-1340.4,-1151.2,-1340.3],[11,1268.4,969.6,1259.9,970.7,1259.3,966.5,1267.8,965.4],[2.5,899.7,958.5,905.5,964.1,905.4,970.5,900.1,975.8,892.9,968.7,893.2,965.1],[5.5,1295.3,936.9,1296.3,945,1285.3,946.3,1284.9,942.4,1291.6,941.6,1291.1,937.4],[5,-1310.2,-1339,-1307.1,-1338.2,-1308.1,-1333.9,-1311.2,-1334.7],[7.5,1292.7,-1015.6,1294.9,-1011.5,1280.7,-1004.2,1278.6,-1008.3],[9.25,1361.2,385.9,1366.4,384,1370.9,397,1365.7,398.8],[7.5,1077.7,1196.1,1081.6,1200.8,1077.9,1203.9,1074,1199.2],[13.5,1206,998.9,1207.8,1011.6,1200.4,1012.6,1198.6,999.9],[5,253.3,1316.8,254.2,1324.5,239.9,1326.1,239,1318.7],[6.5,-1075,-1302.9,-1075.4,-1293.8,-1080,-1294,-1079.7,-1303],[2.5,60.1,1235.3,67,1250.4,59.4,1253.9,55.6,1245.8,49.8,1248.6,46.4,1242],[9.5,-1085.3,-350,-1083,-349.8,-1083.1,-347.8,-1078.9,-347.5,-1079.6,-337.8,-1086.2,-338.3],[9,-1127.4,1075.1,-1112.7,1079.8,-1115.8,1089.4,-1130.5,1084.6],[8.5,-1104.1,1049.3,-1107,1059.5,-1127.3,1053.9,-1124.5,1043.8],[2.5,-1069.9,1071.7,-1071.7,1093.2,-1074.5,1093,-1072.7,1071.5],[4,1101.7,-472,1104.6,-463.6,1099.6,-461.9,1096.8,-470.3],[4.5,993.3,-638,989.7,-636.8,987.8,-642.7,991.4,-643.9],[2.5,-1391.3,984,-1387.5,990.3,-1393.5,993.9,-1397.3,987.6],[5.5,1285.8,-254.1,1288.2,-249.2,1282,-246.2,1279.6,-251.1],[4,-1.9,1144,1.5,1147.4,-2.3,1151.2,-5.7,1147.8],[9,-1348,-1331.2,-1343.5,-1330.9,-1343.8,-1325.8,-1348.2,-1326],[5.5,-1132.1,-478.8,-1146.2,-477.9,-1146.9,-488.7,-1132.8,-489.6],[11,1239,-1095.8,1232.1,-1108.1,1234.8,-1109.6,1241.7,-1097.4],[16,1226.4,-1163.6,1216.3,-1160.1,1205.5,-1190.8,1229.5,-1199.2,1235.7,-1181.6,1221.8,-1176.8],[5,645.6,-1215.9,648.1,-1212,634,-1202.8,631.5,-1206.6],[7.5,1168.1,-1037.8,1170.9,-1030.5,1159.7,-1026.2,1156.9,-1033.6],[11.5,1317.9,1330.2,1301.7,1331.2,1301,1321.3,1317.3,1320.3],[8.75,-1377.2,719,-1371.4,716.9,-1367.4,728.1,-1373.1,730.2],[4,1240.2,74.5,1256.2,74.9,1255.7,95.5,1242.3,95.2,1242.5,87.3,1233.9,87.1,1234.1,81.1,1240.1,81.3],[10.5,1242.7,-1098.7,1235.5,-1109.2,1242,-1113.5,1249.1,-1103],[4,1048.6,-789.5,1054.4,-780.1,1051.3,-778.2,1045.5,-787.6],[8,-1189.2,-480.3,-1200.3,-477.5,-1201.5,-482.1,-1190.3,-484.9],[6,198.9,1378.5,178.1,1379.5,177.7,1369.5,198.4,1368.5],[4.5,-1355.2,-1344.3,-1348.9,-1338.9,-1354.2,-1332.8,-1360.5,-1338.2],[2.5,156.3,1288.2,158.1,1283.3,166.3,1286.2,164.6,1291.1],[13.5,1308.5,1055.2,1295.2,1057.9,1291.2,1038.5,1304.5,1035.8],[15,1082.6,-971.9,1076.4,-968.8,1070.1,-981.2,1076.2,-984.3],[2.5,601.9,-1041.3,605.9,-1035.8,598.4,-1030.3,596.6,-1032.8,600.9,-1035.9,598.6,-1039],[2.5,1062.9,-725.9,1068.5,-727,1069.5,-721.7,1063.9,-720.6],[2.5,1044.2,1030.9,1047.5,1036.1,1039.6,1041.1,1036.3,1035.9],[7,1230.8,-212,1231.7,-208.9,1223.5,-206.7,1222.6,-209.8],[5.5,1347.1,-197.4,1343.1,-204.5,1349.5,-208,1353.4,-200.8],[2.5,1237,45.7,1245,46.6,1244.3,52.2,1236.4,51.3],[2.5,946.2,-740.7,948.5,-735.2,943.2,-733,940.9,-738.5],[2.5,1238.3,755.6,1248.3,762.3,1244.5,768,1234.4,761.4],[5,-1384.5,-1219.8,-1390.8,-1219.7,-1391,-1229.5,-1384.7,-1229.5],[2.5,-802.9,1388.7,-797,1390.6,-800.6,1401.8,-806.5,1399.9],[5.5,1310.8,-723.5,1324.8,-727,1327.3,-716.8,1313.4,-713.3],[5,1140.2,1116.4,1144.3,1123.6,1140.7,1125.6,1141.9,1127.6,1135.9,1130.9,1130.8,1121.6],[2.5,-1240,603.5,-1235.8,602,-1234.3,606.5,-1238.5,607.9],[7.5,-1262,-1282.3,-1266.8,-1282.6,-1266.7,-1285.3,-1261.8,-1285],[11.5,-1160.3,-1281.9,-1166.8,-1281.8,-1167,-1288.3,-1160.4,-1288.4],[16.5,-1386.8,656.7,-1380,654.4,-1375.6,667.5,-1382.3,669.8],[4,-1164.6,1388.5,-1160.6,1387,-1159.3,1390.4,-1163.3,1391.9],[9,-1085.6,-401.5,-1097.7,-401.2,-1097.9,-406.7,-1085.7,-407],[9.5,1018.6,1374.9,1018.9,1389,1007,1389.3,1006.7,1375.2],[2.5,-625.5,-1261.5,-557.1,-1256.8,-558.8,-1232.5,-570.4,-1233.2,-570.6,-1231.1,-627.4,-1235,-626.4,-1249.1,-621.7,-1248.8,-621.3,-1254.1,-626,-1254.4],[2.5,1129.4,1153.3,1131.7,1151.7,1134.4,1155.3,1137.8,1152.8,1140.2,1156,1134.7,1160.3],[7,-1090.3,-311.6,-1085.8,-311.3,-1086.4,-303.9,-1090.8,-304.2],[2.5,-1292.4,-65.5,-1287.9,-64.6,-1288.6,-61.2,-1293.1,-62.1],[4.5,-1348.5,645.1,-1361.7,650.2,-1369.2,631,-1356.1,625.9],[20,-1392.2,-298.4,-1386.8,-282.3,-1404.5,-276.3,-1410,-292.4],[5,929.6,1123.6,936.2,1130.4,933.3,1133.2,926.7,1126.4],[7,-1302.3,621.6,-1298.1,629.2,-1304.1,632.4,-1308.3,624.9],[10,-1260.5,-899.8,-1256.3,-882.2,-1265.9,-880,-1270.1,-897.5],[7.5,-1167,-1298.7,-1176.1,-1298.5,-1176.2,-1303.3,-1167.1,-1303.4],[3.5,-88.6,1111.5,-86.1,1109,-80,1115,-82.5,1117.5],[11.5,-1094.6,-525.9,-1089.5,-525.6,-1090.1,-515.9,-1095.2,-516.2],[5,-75.6,1099.1,-69.6,1106.9,-76.6,1112.2,-82.5,1104.4],[2.5,1244.6,-935.9,1247,-931.5,1240.3,-927.8,1237.9,-932.2],[8,-1220.5,-872.3,-1218.5,-863.6,-1223.3,-862.5,-1225.2,-871.2],[4.5,1360.1,982.1,1365.1,981.3,1365.8,985.2,1360.8,986],[7.5,-1274.5,1178.3,-1272.9,1190.3,-1284.8,1191.8,-1286.3,1179.8],[8.5,-1191.4,-446.6,-1190.1,-432.6,-1196.8,-432,-1198.1,-445.9],[2.5,1130.8,814.6,1127.8,811.2,1134.7,805.2,1137.8,808.6],[8.5,1214.8,1372.7,1205.7,1368,1210.7,1358.2,1219.8,1362.8],[8,-1072.5,-630.6,-1071.7,-623.8,-1079.6,-622.9,-1080.3,-629.8],[12,520.5,-1379.6,527.7,-1363,516.1,-1358.1,508.9,-1374.7],[6,-1113.2,943.1,-1128.8,946.2,-1131,935.4,-1115.3,932.3],[10.5,-1119,-502.6,-1111.2,-502.2,-1111.4,-498.7,-1119.2,-499.1],[7,1303.3,-947.3,1308.2,-937.2,1304.3,-935.3,1299.4,-945.4],[6,-1187.3,-584.4,-1183.6,-584.6,-1183.4,-581.3,-1187.1,-581],[2.5,859.3,-1325.9,861.8,-1321.2,852.2,-1316,849.6,-1320.6],[4,1203.6,-887.4,1206.5,-882.2,1196.7,-876.8,1193.9,-881.9],[5,1122,-1101.2,1131.3,-1091.5,1117.2,-1078,1107.9,-1087.7],[31,1317.7,-58.3,1312.6,-62.8,1311.8,-71.1,1318,-75.4,1317.2,-90,1315.8,-90,1310,-94.2,1309.2,-102.5,1314.4,-107.2,1321.6,-107.4,1337.8,-92.7,1360.4,-95.7,1375.1,-113.2,1383.1,-115.1,1388.5,-111,1389.9,-103,1385.8,-96.5,1386.1,-84.2,1392.1,-78.7,1392.8,-70.5,1387.5,-64.9,1379.7,-64.3,1362.1,-77.8,1337,-75.4,1325.5,-58.7],[5.5,-1129.9,-1232.1,-1126.4,-1232.5,-1124.9,-1218.4,-1131.6,-1217.7,-1132.6,-1226.8,-1129.4,-1227.1],[8.5,1376.6,906.5,1378,913.6,1371.1,914.9,1372.6,922.9,1362.9,924.7,1362,920,1357.4,920.9,1355.4,910.5],[4,1019.3,-888.3,1022.3,-890.1,1028.4,-879.9,1025.3,-878.1],[8,-1119.5,-659.4,-1111,-659.8,-1110.7,-653,-1119.2,-652.6],[2.5,941,-609.2,939.8,-608.4,937.4,-610.1,942.1,-616.4,950.7,-610.1,949.9,-609,947.5,-610.7,946.8,-609.8,951.3,-606.5,949,-603.4],[10.5,1210.9,1112.4,1207,1113.5,1205.4,1108.1,1209.4,1107],[8.5,1296.3,936.2,1280.7,938.2,1279.8,931.5,1295.4,929.4],[4,-1329.8,-1042.1,-1324.3,-1042.4,-1323.6,-1031.8,-1329.1,-1031.5],[3.5,-923.1,796,-918.9,806.8,-929,810.8,-933.2,800],[4,1394,-1126.4,1381.8,-1147.3,1385.9,-1149.7,1398.1,-1128.8],[16,-1047.9,-691.6,-1059.6,-689.7,-1062.1,-705.6,-1050.5,-707.5],[6,1078.3,141.4,1103.9,120.4,1122,142.4,1096.4,163.4],[2.5,-1260.5,-104.3,-1261.5,-97.5,-1264,-97.9,-1263,-104.7],[2.5,1017.7,-825.8,1025.5,-812.6,1020.1,-809.4,1012.3,-822.6],[9,1182.8,1029.2,1185,1042.4,1175.8,1043.9,1173.6,1030.7],[7,222.3,1318.7,226.3,1318.2,226.7,1321,233.6,1320.2,234.6,1328.2,223.7,1329.5],[7,-1365.5,-1324.1,-1356.4,-1322.4,-1358.2,-1312.4,-1367.4,-1314.2],[11,-1161.8,1008.9,-1176.6,1008.2,-1176,995.2,-1161.1,995.9],[2.5,1228.5,-1330.2,1227.6,-1335.7,1233.2,-1336.6,1234.1,-1331.1],[12.5,1096.4,1383.7,1083,1384.4,1082.2,1370.2,1095.6,1369.5],[8.5,-1221.5,-702.6,-1237.9,-698.1,-1240.1,-706.1,-1223.7,-710.6],[2.5,288.7,869,289.4,873.5,285.7,874.1,284.9,869.6],[2.5,441.1,1320.3,434.6,1321,434,1315.1,440.5,1314.5],[2.5,1255.2,-1321,1241.6,-1318.1,1241,-1320.8,1218.5,-1316.1,1216.3,-1326.6,1219.5,-1327.2,1220.9,-1320.5,1274.3,-1331.7,1274.9,-1328.9,1254.5,-1324.7],[3.5,1395.9,220.7,1382.7,225.1,1378.1,211.4,1391.3,207],[14.5,-1232.2,1169.6,-1248.2,1174.1,-1251.3,1163.5,-1235.2,1159],[11,-1209.2,-505.8,-1223.2,-502.2,-1224.8,-508.2,-1210.8,-511.9],[10.5,263.6,1388.8,265.1,1396.9,256.6,1398.4,255.2,1390.3],[13.5,1132.7,-1025.4,1143,-1006.3,1129.3,-999.1,1119.1,-1018.2],[26.5,-1069.5,1337.8,-1058,1336.8,-1057,1347.5,-1053.8,1347.2,-1053.4,1352.9,-1056.5,1353.2,-1056.2,1357.1,-1061.2,1357.6,-1061.5,1353.6,-1066.7,1354.1,-1067.5,1344.2,-1068.9,1344.3],[2.5,-472,-1283.4,-483.2,-1254.7,-493.5,-1258.8,-482.2,-1287.4],[6,1352.2,-1219,1353.4,-1215.4,1348.4,-1213.7,1347.1,-1217.3],[4.5,-1015,-1382.8,-1008.9,-1383.3,-1008.4,-1376.9,-1014.5,-1376.4],[23.5,1004.5,-844.5,994.3,-861.6,1021.2,-877.3,1031.4,-860.1],[5,-1288.9,642.3,-1297.7,647,-1302.7,637.9,-1293.9,633.1],[8.5,1360.2,-1283.6,1362.1,-1277.3,1351.6,-1274.2,1350.6,-1277.6,1355,-1278.9,1354.1,-1281.8],[12,1268.1,1021.9,1260.4,1023.2,1258,1008.9,1265.7,1007.6],[7.5,-1243,-696.3,-1257.3,-692.3,-1259.9,-701.4,-1245.5,-705.4],[10,-1201.2,-564.8,-1200,-559.9,-1205.4,-558.6,-1206.6,-563.5],[6,239.9,1326.1,240.3,1330.1,235.4,1330.6,234.9,1326.7],[11,-1318.5,-976.3,-1317.2,-970.3,-1329.9,-967.5,-1331.3,-973.5],[10.5,1110.9,1349,1123.2,1354.2,1119.7,1361.2,1107.6,1356.8],[8,1258.1,1316.3,1258.3,1327.6,1253.7,1327.7,1253.5,1316.3],[11.5,1340.1,-1294.4,1343.3,-1284.1,1337.2,-1282.2,1334,-1292.5],[2.5,1096.5,-739.6,1100.1,-735.8,1096.7,-732.5,1093.1,-736.4],[10.5,-1181.3,-778.2,-1184.2,-788.2,-1177.3,-790.2,-1174.3,-780.3],[17,-1213.7,1140.3,-1212.5,1149.9,-1221.7,1151.1,-1223,1141.5],[5,-1279.4,-668.1,-1276.3,-657.6,-1281.6,-656.1,-1284.7,-666.5],[2.5,35.4,916.9,28.3,916.4,28.7,911.7,35.8,912.2],[4,873.8,1172.8,860.1,1189.9,847,1179.5,860.7,1162.4],[8.5,-1064.1,-340.1,-1055.9,-339.5,-1056.4,-333,-1064.6,-333.6],[2.5,-1046.8,-1013.9,-1043.3,-1014.9,-1040.3,-1004.4,-1043.9,-1003.4],[2.5,520.9,1085,523.4,1095.7,515.1,1097.7,512.6,1087],[19,1360.9,385.1,1368.2,406,1335.8,417.4,1328.4,396.5],[8.5,-1266.7,-634.4,-1264,-625.2,-1270.9,-623.2,-1273.5,-632.4],[3,977.3,999.3,978.3,1002.1,971.1,1004.7,970.1,1002],[2.5,-138.3,1397.2,-141,1397.8,-142.2,1392.9,-139.5,1392.2],[10,1286.6,1330.5,1279.4,1330.5,1279.4,1326.3,1286.7,1326.4],[2.5,33.2,1209.8,35.4,1216.3,26.8,1219.2,24.6,1212.7],[8.5,-1209.8,1108.8,-1212.6,1130.1,-1223.3,1128.7,-1220.5,1107.4],[7.5,-1107.5,-492.7,-1107.9,-485.8,-1115.9,-486.2,-1115.5,-493.2],[2.5,-73,1370.8,-68.1,1388.6,-79.7,1391.8,-84.7,1374],[13,1196.8,993.6,1189.9,994.8,1186.9,976.9,1193.8,975.7],[2.5,959,-694,949.7,-688.4,946.3,-693.8,955.6,-699.5],[6,-1247.6,-644.1,-1252.5,-643.2,-1253.5,-648.5,-1250.8,-649,-1250.6,-648,-1248.4,-648.4],[3,1034.2,-546.9,1040.9,-535,1026.1,-526.6,1019.4,-538.5],[13.5,-1175.4,-1388.5,-1185.2,-1388.4,-1184.9,-1399.6,-1175.3,-1399.7],[10.5,-1115.7,1102.5,-1120,1121.6,-1132.4,1118.9,-1128.1,1099.7],[7.5,-1131.2,-634.1,-1128.8,-618.7,-1136.8,-617.5,-1139.2,-632.9],[4,-1386.1,1105,-1389.5,1105.5,-1391.4,1092.7,-1387.9,1092.2],[2.5,230.7,1277.7,231,1280.7,226.9,1281.1,226.6,1278.1],[11,-1267.5,-771.2,-1266.2,-765.7,-1270.8,-764.6,-1272.2,-770.1],[3,1222.7,-331,1224,-325.8,1218.9,-324.5,1217.5,-329.7],[14.5,1197.6,1173.8,1202.1,1174.7,1200.3,1183,1195.8,1182.1],[8.5,-1354.2,-1127.2,-1364.7,-1126.6,-1365.5,-1139.9,-1355,-1140.5],[8,-1183.4,-485.4,-1171.6,-484.7,-1172,-477.1,-1183.8,-477.7],[10,-1090.8,-222.5,-1084.1,-223.2,-1083,-211.8,-1089.7,-211.2],[6.5,1230.6,1193.9,1236,1188.5,1246,1198.5,1243.5,1201,1239.5,1197.1,1236.6,1199.9],[2.5,-822.8,1080.6,-819.1,1080.7,-819.2,1087,-822.9,1086.9],[3,1005.9,-713.3,995,-707.3,991.9,-712.9,1002.8,-718.9],[11,-1214.8,-763.9,-1213,-754.3,-1223.4,-752.4,-1225.2,-761.9],[6.5,-1237.3,-808.2,-1236.3,-803.9,-1242.2,-802.5,-1243.2,-806.9],[10.5,-1081.1,-523,-1080.7,-517,-1087.9,-516.4,-1088.4,-522.6],[2.5,811.1,1274.3,816.6,1278.3,812.4,1284.3,806.8,1280.3],[6,1023.4,1107.2,1029.6,1115,1024.9,1118.7,1018.7,1110.9],[5,944.8,-785.5,930.1,-775,908.1,-805.2,922.8,-815.8],[5.5,1115.3,1254.4,1119.2,1264.7,1110.6,1267.9,1106.7,1257.6],[9,1334.9,1250.5,1321.1,1251.9,1319.8,1238.7,1333.5,1237.3],[4.5,-1189.4,-343.6,-1181.1,-343.5,-1181.2,-339.1,-1189.4,-339.2],[6,927,1115.9,930.8,1119.5,927.5,1122.8,923.8,1119.1],[13.5,-1125.9,-494.5,-1134.8,-494.9,-1134.5,-501.7,-1125.6,-501.3],[11.5,1297,-961.1,1286.4,-954.3,1283.3,-959,1294,-965.9],[11.25,-960,1354.8,-952.2,1356.6,-953.8,1363.7,-961.6,1361.9],[4,173.2,1253.7,147.5,1264.6,142.5,1253,168.2,1242.2],[6,-1093,-467.1,-1087.7,-466.8,-1088.2,-457.2,-1093.6,-457.5],[2.5,937.5,-744.1,943.9,-747.7,946.5,-743.1,940.1,-739.5],[8,-1223.7,-605.6,-1231.7,-604.6,-1233.1,-616.1,-1225.1,-617.1],[2.5,1261.8,295.5,1262.6,304,1253.4,304.9,1252.5,296.5],[4,1374.7,-993.7,1336.8,-979.8,1329.1,-1000.6,1367,-1014.4],[6.5,-1112.8,-398.9,-1107.5,-399.1,-1107.4,-394.8,-1112.6,-394.6],[12,-1153.3,-1391.4,-1162.7,-1391.4,-1162.7,-1402.4,-1152.8,-1402.5],[6,1342.3,-924.3,1333.6,-922,1332.5,-926.4,1341.2,-928.6],[4,83.2,1192.9,65.2,1199.4,61.5,1189.4,79.5,1182.9],[7.5,-1315.6,-825.5,-1313.3,-814.3,-1322.2,-812.5,-1324.5,-823.7],[2.5,657,-950.9,660.6,-946.7,657.5,-944,653.9,-948.3],[7,-1207.8,-724.3,-1205.4,-715.6,-1211.9,-713.8,-1214.3,-722.5],[4.5,-1123.1,-404.9,-1115.7,-404.6,-1116.4,-388.6,-1123.8,-388.9],[11.5,1145.9,1372.4,1122.2,1368.4,1124.1,1357,1147.8,1361],[8.5,-1252.5,1289.8,-1240.5,1305.7,-1249.6,1312.5,-1261.6,1296.5],[7.5,-1054.2,691.6,-1053.1,670.2,-1041.5,670.8,-1042.6,692.2],[4,1394.3,-1298.3,1396.2,-1290.3,1390.7,-1289,1388.8,-1296.9],[50.5,-1364.9,-487.6,-1362.7,-476.3,-1385.7,-471.6,-1388,-483],[2.5,-1138.4,-1224.4,-1134.7,-1224.5,-1134.4,-1216.8,-1138.1,-1216.7],[12.5,1367,960,1358.3,961.5,1355.9,948.4,1364.6,946.8],[26,-1052.1,1367.5,-1050.8,1381.5,-1056.5,1382,-1056.7,1378.9,-1064.4,1379.6,-1065.4,1368.7],[9,1391.8,-498.4,1380.8,-505.3,1388.1,-516.8,1399.1,-509.9],[8.5,1285.3,-949.9,1290.3,-942.2,1281,-936.4,1276.1,-944.1],[5,1373.7,-1371.1,1378,-1371.8,1378.9,-1365.5,1374.6,-1364.9],[7,-1208.4,-368.7,-1196.8,-369.6,-1196.1,-360.9,-1198.3,-360.8,-1197.6,-350.8,-1207,-350.1],[5,-1235.2,-898.6,-1232.5,-888.1,-1242.2,-885.5,-1245,-896],[4.5,-1186,-194.2,-1189,-174.1,-1190.4,-174.2,-1190.8,-170.8,-1199,-171.8,-1199.3,-169.6,-1206.7,-170.5,-1204.3,-189.9,-1201.3,-189.6,-1200.5,-196],[21.5,1139.5,-955.9,1107.5,-936.3,1090,-964.5,1122,-984.2],[5.5,-1067,-1302.5,-1060.9,-1302.2,-1061.3,-1293.2,-1067.4,-1293.5],[2.5,1273.3,-1033.2,1275.3,-1029.2,1270.2,-1026.7,1268.2,-1030.7],[11.5,403.1,-1376.8,396.1,-1378.2,400.2,-1398.3,407.2,-1396.9],[2.5,856.1,1291.5,861.7,1295.6,857.3,1301.5,851.8,1297.5],[4,447.9,-1395.2,442.8,-1394.9,442.3,-1403.2,452.2,-1404.7,452.2,-1403.8,456.2,-1404,456.7,-1395.7,452,-1395.4,452.1,-1394.4,448,-1394.2],[16.5,1056.1,-984.8,1066.9,-963.6,1060.3,-960.3,1049.5,-981.5],[12,1291.5,-1138.2,1294.5,-1135.2,1294.5,-1131,1291.5,-1127.9,1287.2,-1127.9,1284.1,-1130.9,1284.1,-1135.2,1287.1,-1138.2],[6.5,-1142.2,-1281.3,-1149.5,-1281.5,-1149.3,-1291,-1142,-1290.9],[2.5,1180.5,-363.6,1167.7,-359,1166.2,-362.9,1179,-367.6],[12.5,1221.6,954.8,1204.5,957.6,1203.5,951.4,1220.6,948.5],[2.5,-1325.8,-1378.9,-1328.1,-1381.5,-1310.5,-1397.8,-1305.3,-1391.8,-1322.5,-1379.5,-1323.6,-1380.8],[3.5,196,1381.8,199,1381.2,200.3,1388.2,197.3,1388.8],[2.5,-194.7,440,-191.9,440.6,-193.1,446.5,-195.9,445.9],[3.5,974.8,-617.2,968.8,-611.9,964.4,-615.4,969.7,-621.6],[11,1175.1,1266.9,1172.8,1262.9,1180.3,1257.8,1182.5,1261.7,1179.2,1263.5,1177.5,1260.7,1176.5,1261.4,1178.5,1264.5],[14.5,1351,1021.2,1341,1023.2,1338.1,1009,1348.1,1007],[2.5,971.5,-591.1,974,-591.1,976.7,-588.3,976.7,-586.1,975,-586.1,971.4,-588.9],[6,1225.3,-860.4,1228.6,-855.2,1225,-852.9,1221.7,-858.1],[6,1393,-10.6,1376.5,-8.4,1374.4,-24.1,1390.9,-26.3],[3.75,-1230.2,-893.5,-1223.7,-895,-1222.8,-891,-1229.3,-889.6],[9.5,1286.7,1325.8,1279.4,1326.2,1279.2,1321.5,1286.4,1321.2],[14.5,-1066.7,-706.6,-1065.7,-690.9,-1074.2,-690.4,-1075.2,-706.1],[16.5,1348.6,1005.6,1339.3,1007.2,1337.1,994.7,1346.4,993],[7,1263.8,-1139.9,1269.1,-1142.3,1273.2,-1133.2,1267.9,-1130.9],[2.5,-1137.6,-189.8,-1136.9,-183.2,-1147.2,-182.2,-1147.9,-188.7],[12.5,-1189.9,-1388.9,-1207.3,-1388.8,-1207.3,-1403.6,-1190,-1403.7],[4,986.3,1045.6,994.6,1052.8,989.1,1059.2,980.8,1052],[6,1275.5,-1194.1,1280.8,-1195.8,1281.8,-1192.6,1276.5,-1190.9],[14.5,1275.8,1111.3,1258,1114.8,1253.5,1091.9,1271.2,1088.4],[2.5,121.5,1338.8,125.6,1338.1,126.4,1342.8,122.3,1343.5],[10,-1109.4,-573.6,-1108,-558,-1116.9,-557.2,-1118.3,-572.8],[8,-1363.4,-1169.3,-1371.8,-1169.2,-1371.9,-1182.8,-1363.5,-1182.9],[8.5,-1202.4,-691.4,-1215.2,-688.5,-1217.1,-697,-1204.3,-699.9],[11,-1231.1,-758.7,-1229.8,-753.3,-1236.6,-751.7,-1237.8,-757.1],[8.5,-1149.8,-571.7,-1144.4,-571.3,-1145,-562.5,-1150.4,-562.8],[6,930.5,1112.4,934.3,1115.9,931.3,1119.1,927.5,1115.6],[9.5,-1060.3,-572.9,-1054.8,-572.5,-1055,-570,-1060.5,-570.3],[18.5,1244,953.2,1235.9,954.3,1234.8,946.3,1242.9,945.2],[13.5,-1381.3,612.7,-1387,614.9,-1389.9,607.4,-1384.2,605.3],[4,-1040.9,755.9,-1037,762.4,-1043.5,766.3,-1047.4,759.9],[14,-1126.8,-508,-1135.8,-508,-1135.9,-520,-1124,-520.1,-1123.9,-510,-1126.8,-510],[2.5,931.1,1085.4,936.7,1091.2,933.8,1094,928.1,1088.2],[2.5,1156.8,-1266.9,1153.1,-1265.5,1151.1,-1270.9,1154.8,-1272.2],[11,-1264.2,-711.7,-1278.9,-707.8,-1281.1,-716,-1266.4,-719.9],[7,-1375.1,-1267.6,-1375,-1274.3,-1363.3,-1274.1,-1363.5,-1267.4],[5,1260.7,1343.7,1249.5,1344.3,1249,1336.3,1260.2,1335.6],[9.25,1225,-1016.4,1230.6,-1005.1,1220.4,-1000.2,1214.8,-1011.5],[3,-950.6,921.5,-949.4,924.3,-958.8,928.4,-960,925.7],[4,1130.4,1119.8,1132.4,1127.1,1127,1128.6,1125,1121.3],[7.5,-1098.5,-313,-1114.6,-310.8,-1115.5,-316.9,-1099.3,-319.1],[9.5,-1090.4,-277.2,-1089.4,-265,-1098,-264.3,-1099,-276.5],[6.5,-1124,-271.2,-1117.1,-271.9,-1116.1,-261.9,-1123,-261.2],[7.5,-1158,-525.8,-1182,-523.7,-1183.9,-546.2,-1174.8,-546.9,-1174.6,-544.7,-1171.7,-544.9,-1171.8,-545.7,-1166.8,-546.1,-1166.9,-547.6,-1160,-548.2],[2.5,1106.4,831.8,1107.4,835.8,1103.2,836.7,1102.3,832.7],[13,1275.3,1235.2,1274.6,1227.6,1290.9,1226.2,1291.5,1233.9],[3,919.7,1094.4,927.4,1101,925.1,1103.7,917.4,1097],[14,990.1,1150.7,964.6,1179.7,954.1,1170.7,979.6,1141.7],[3.5,-85.2,1355.2,-82.5,1360.6,-88.5,1363.5,-91.1,1358.1],[10,1224.2,1282.6,1228.6,1282.9,1228.4,1287.5,1223.9,1287.3],[7.5,-1152.5,-185.9,-1162.6,-185.2,-1163.8,-202.5,-1153.7,-203.2],[5.5,-942.5,1323.6,-956.5,1323.4,-956.4,1314.1,-942.4,1314.3],[6,1061,1163.8,1065.5,1159.6,1084.4,1179.4,1079.7,1183.8],[17,1041.2,1206.2,1056.3,1221.1,1047,1230.4,1031.8,1215.5],[7.5,-1254,-642.7,-1260.3,-641.2,-1261.9,-647.8,-1255.6,-649.3],[12.5,-1275.5,-822.9,-1290.3,-818.8,-1291.4,-822.9,-1276.7,-827],[4,1054.1,1180.6,1058.2,1185.8,1053.9,1189.1,1049.9,1184],[12.5,1300,1138.7,1300.8,1152,1290,1152.7,1289.1,1139.4],[8.5,1359.6,1261.3,1342.3,1262.1,1342.1,1257,1359.3,1256.2],[5.25,-1289.1,-659.7,-1293.2,-658.6,-1295,-665.2,-1290.8,-666.2],[14.5,-1394.8,-409.8,-1395.7,-429.4,-1373.5,-430.3,-1372.7,-410.7],[13,-1109.7,-677.6,-1110.1,-664.6,-1117.6,-664.8,-1117.2,-677.8],[3.5,975.7,1058.7,977.2,1060.6,969.5,1066.9,966,1062.6,972,1057.8,973.9,1060.1],[2.5,-777.2,-1279.8,-783.1,-1277.9,-786.4,-1288.4,-780.4,-1290.2],[8.5,-1205.4,-239.9,-1195.4,-240.5,-1195,-234.8,-1205,-234.2],[10,903.6,1137.4,920,1151.5,911.6,1161.1,895.2,1147],[2.5,-744.7,1178,-741.8,1184.4,-753,1189.5,-755.9,1183.1],[2.5,1393.8,-935.2,1373.9,-931.3,1372.5,-938.1,1392.5,-942],[4,1053.9,-503.6,1041.8,-496.6,1038.7,-501,1044.8,-504.1,1042.4,-508.8,1049.7,-512.9],[3,-1191.3,-1208.7,-1191.6,-1215.1,-1181.7,-1215.5,-1181.4,-1209.2],[8.5,-1246.8,-973.6,-1261.5,-970.4,-1262.6,-975.6,-1248,-978.8],[6.5,-1199.9,905.3,-1183.8,912.6,-1189.1,924.1,-1205.2,916.7],[14,-1363,695.2,-1375.8,700.3,-1379.6,691,-1366.9,685.8],[6.75,-1116.3,-194.7,-1109.4,-195.4,-1108.5,-186.8,-1115.5,-186.1],[11,-1283.4,-854.6,-1298.4,-851.8,-1300.9,-865,-1285.9,-867.8],[2.5,1196.8,739,1193.5,736.2,1197.8,731.4,1201,734.2],[9.5,1058.7,-827.3,1072.5,-804.4,1063,-798.8,1049.2,-821.6],[9,-1019.5,-405.2,-1033.5,-406.6,-1032.8,-412.6,-1018.8,-411.2],[6.5,139.1,1221.4,147.7,1241.6,139.2,1245.2,130.6,1224.9],[12,-1266.1,-723,-1281.8,-718.7,-1285.5,-731.8,-1269.8,-736.2],[5,-1313,-1277.7,-1302.8,-1278.2,-1302.5,-1271.9,-1312.7,-1271.4],[4.5,1379.9,-397.1,1385.6,-395.4,1384.5,-391.6,1378.8,-393.3],[6,-1244.8,-1376.8,-1257.9,-1377.1,-1258.1,-1384.9,-1244.9,-1385.1],[3,-1300.1,-1303.2,-1293.1,-1302.9,-1293.3,-1299.2,-1300.3,-1299.5],[5,-1270.4,-952,-1269,-943.6,-1273.7,-942.8,-1275.1,-951.2],[4.5,1363.3,343.2,1382.3,336.8,1387.8,352.8,1368.9,359.3],[16.5,1267.8,1140.8,1279.5,1140,1280.3,1153.3,1268.6,1154.1],[8.5,-1062,-570.5,-1058.8,-570.6,-1058.7,-566.7,-1061.9,-566.6],[2.5,1302.1,630.6,1297.8,627.5,1301.6,622.4,1305.9,625.5],[3.5,-930.7,884,-922.8,900.5,-938.8,908.2,-946.8,891.7],[4,-1279.9,-1347.1,-1269.8,-1346.5,-1270,-1342.6,-1280.1,-1343.2],[3,-1017.7,-367.8,-1017.2,-370.8,-1010.7,-369.9,-1011.1,-366.8],[11,1391,1303.1,1376.1,1303.3,1376,1293.8,1390.9,1293.6],[8,1222.2,228.4,1225.5,245.2,1217.5,246.7,1214.2,229.9],[7.5,-1311.2,-1331.3,-1306.8,-1331.1,-1307.2,-1323.9,-1311.5,-1324.1],[4,-1201,-331.5,-1200.3,-323.9,-1204.8,-323.4,-1205.5,-331.1],[9.5,-1120.8,-553.2,-1114.5,-553.9,-1113.3,-543.1,-1119.7,-542.5],[8.5,-1094.4,-1240.2,-1104.3,-1238.9,-1105.8,-1250.4,-1095.9,-1251.7],[12,1204.3,-1012,1205.4,-1008,1193.7,-1004.6,1192.5,-1008.5],[8.5,1362.5,-263.3,1349.6,-263.4,1354.4,-270.6,1359.6,-274.7,1362.4,-273.9],[3,21,1315.1,26.5,1314.6,26.8,1318.4,21.4,1319],[2.5,964.6,1194.4,970.6,1199.6,968,1202.6,962,1197.4],[4,1279.4,-877,1284.8,-880.6,1296.8,-862.8,1291.4,-859.2],[2.5,1160.8,107.6,1162.3,111.4,1151.3,115.8,1149.8,112],[9,-63.1,1061.9,-57,1069.2,-53.3,1066.1,-32,1091.3,-57.1,1112.6,-78.5,1087.4,-64.3,1075.4,-70.5,1068.1],[5,-1030.8,-308,-1026.2,-307.7,-1026.4,-304.3,-1031.1,-304.6],[4,1235.3,185.4,1236.6,192.1,1228.7,193.7,1227.4,187],[7.25,1308.9,-1211,1313.2,-1212.5,1315.4,-1205.9,1311,-1204.5],[7,191.1,1333.4,196.5,1332.8,197.5,1341.2,192.1,1341.8],[3.5,-1163,1168.9,-1169.9,1179.1,-1183.1,1170.4,-1176.3,1160.1],[4,-1272.8,-241.6,-1266.2,-245.9,-1262.9,-240.8,-1265.2,-239.3,-1263.1,-236,-1267.4,-233.2],[5,-1027.7,-469.7,-1028.1,-458.7,-1039.2,-459.1,-1038.8,-470.1],[6,1337.8,1388.8,1360.8,1389.5,1360.6,1397.4,1337.6,1396.8],[2.5,1052.2,-673.4,1054.2,-665.1,1046.2,-663.2,1044.2,-671.4],[9,-1183.4,-600,-1192.4,-599.4,-1193.1,-610,-1184.1,-610.6],[4,995.7,-737.2,998.5,-732.6,994.6,-730.2,991.8,-734.8],[8,1397.9,-1351.5,1398.8,-1346.1,1382.2,-1343.4,1381.3,-1348.7],[4,-1135.1,-403,-1130.1,-403.4,-1129.4,-394.1,-1134.4,-393.7],[11.5,-1325.3,595.4,-1322.8,601.1,-1336.7,607.2,-1339.2,601.5],[4.5,1349.8,669,1353.7,670.5,1352.6,673.6,1348.6,672.2],[3.5,1332.6,-893.6,1326.3,-889.5,1320,-899.2,1326.3,-903.3],[7,-1312.5,-1272,-1305,-1271.7,-1305.1,-1269.6,-1301.7,-1269.4,-1302.1,-1261.3,-1313,-1261.8],[2.5,-945.5,1306.1,-936.8,1307.4,-937.4,1311.2,-946.1,1309.8],[10,-1330.3,-1210.3,-1321,-1209.9,-1321.4,-1202.2,-1330.6,-1202.6],[8.5,1289.5,-1222.8,1301.9,-1226.5,1304.7,-1217.1,1292.3,-1213.4],[2.5,734.2,-1164.6,735.7,-1161.6,730.8,-1159.1,729.3,-1162.1],[5.5,1208,1330.6,1208.3,1338.3,1201.6,1338.6,1201.2,1330.9],[11.5,-1016.2,-647.3,-1007.6,-647.6,-1007.3,-639.3,-1015.8,-638.9],[8.5,1270.4,1286.8,1270.9,1310.9,1259.2,1311.1,1258.6,1287],[6,1146.1,1099.7,1147,1101.2,1142.7,1104,1144.8,1107.2,1142.5,1108.7,1139.4,1104.1],[10,1362.1,-1277.3,1364.8,-1268.4,1359,-1266.7,1356.3,-1275.6],[13,1354.2,975.7,1344.8,977.2,1342.8,965.4,1352.2,963.9],[3.5,1238,70,1240.5,69.6,1241,73.6,1238.5,73.9],[3,-636.3,-1254.3,-631.8,-1254,-632.2,-1248.2,-636.7,-1248.5],[10.5,-1179.6,1013.5,-1185.4,1042,-1205.1,1038,-1203.5,1030.2,-1195.4,1031.8,-1194.9,1029.6,-1204,1027.8,-1202.5,1020.5,-1193.4,1022.4,-1193,1020.5,-1201.6,1018.7,-1199.7,1009.4],[6.5,1264.5,1270.1,1264.5,1278.5,1258.6,1278.5,1258.5,1270.1],[6.5,-1338.8,-889.7,-1337.2,-882.7,-1348.5,-880.2,-1350,-887.3],[2.5,1016.8,-723.8,1020,-716,1014,-713.5,1010.8,-721.3],[7,1211.2,-1235.9,1200.5,-1232.6,1195.8,-1247.9,1206.4,-1251.2],[2.5,935.8,-687.5,939.2,-682.1,930.5,-676.7,927.1,-682],[9.5,-1156.8,-407,-1156.4,-401.6,-1164.6,-401,-1165,-406.4],[3.5,1384.2,200.2,1386.9,199.5,1388.9,207.7,1386.2,208.4],[13,-1153.5,-746.8,-1152.3,-736,-1160.5,-735.1,-1161.6,-746],[10.5,-1122.5,-372.1,-1118.6,-372.2,-1118.4,-365.2,-1122.3,-365.1],[12.5,-977.5,1393.4,-971.1,1396.8,-973.1,1400.4,-979.5,1397],[3.75,-1342.1,-1376.4,-1338.1,-1370.8,-1341.7,-1368.2,-1345.7,-1373.8],[16.5,1335.2,1222.4,1328.7,1223,1328.9,1213.4,1335.4,1214.1],[5.5,-1262,1298.1,-1250.9,1313.7,-1259.5,1319.7,-1270.6,1304.1],[15,-1174.7,888,-1192.7,879.9,-1188.2,870,-1170.2,878],[2.5,736.9,-1158.5,739.6,-1155.8,733.1,-1149.6,730.5,-1152.3],[15.5,-1265.4,1111,-1262.2,1135.3,-1274.4,1137,-1277.7,1112.7],[11,1382.7,1246.9,1371,1247.5,1370.2,1233.7,1381.9,1233],[2.5,1193,-513.5,1183.3,-511.8,1181.5,-521.9,1191.2,-523.5],[6,203.8,1220.5,207.8,1219.6,210,1229,206.1,1229.9],[6,1265.7,1207,1266.1,1216.1,1259.2,1216.4,1258.9,1210.2,1257.2,1210.2,1257.1,1207.4],[5.5,979.2,1070.7,998.5,1088.1,994.8,1092.3,975.4,1074.9],[2.5,991.9,-557.6,995.1,-558.1,995.9,-553.1,992.6,-552.7],[4,1282.2,1065.7,1285.2,1066,1284.8,1069.8,1281.7,1069.4],[2.5,-967.6,-255.5,-971.1,-256.5,-969.8,-260.9,-966.4,-260],[16,-1020.8,-625.8,-1034.4,-625,-1034.8,-631.1,-1021.1,-631.9],[3.5,-1082.4,-798.7,-1079.8,-785.6,-1088.5,-783.8,-1091.2,-796.9],[4.5,235.6,1202,242.6,1201.5,243.2,1208.6,236.1,1209.1],[6,-1235.9,-1327.3,-1231.7,-1327.1,-1232,-1320.7,-1236.2,-1321],[8,32.9,1354.6,40.5,1357.1,38.1,1364.5,30.5,1362],[9.5,-1207.5,-802.8,-1218.1,-800.6,-1222.6,-822.4,-1212,-824.6],[15,1284.1,1122.7,1285.2,1139.7,1266.9,1140.8,1265.8,1123.9],[9.5,-926.6,1340.3,-930,1349.6,-939.5,1346.2,-936,1336.9],[11,1360,1040.3,1349.5,1041.7,1347.8,1028.1,1358.2,1026.7],[3,1042.2,-578.8,1027.7,-569.4,1025.6,-572.8,1040.1,-582.1],[2.5,1165.7,-865,1159.9,-860.4,1157.8,-863,1163.6,-867.6],[15,1104.6,-1038.9,1108,-1032.1,1097.3,-1026.7,1093.8,-1033.5],[9.5,1223.6,1127,1230.9,1164.6,1214,1167.9,1206.7,1130.3],[2.5,1017,-542.7,1019.4,-538.5,1006.3,-531.2,1004,-535.3],[8,1206.8,-1075.4,1208.2,-1070.2,1198.1,-1067.3,1196.7,-1072.5],[4.5,1182.9,-1067.5,1179.7,-1082.9,1191.6,-1085.4,1198.2,-1053.4,1190.2,-1051.8,1189.1,-1057.1,1192.7,-1057.9,1190.4,-1069],[4,1117,1136.6,1122,1136.3,1122.6,1144.4,1117.5,1144.7],[7,-1096.7,-192.3,-1102.6,-191.8,-1103.1,-198.2,-1097.3,-198.7],[13,-1275,-898.8,-1286.3,-895.8,-1287.9,-901.7,-1276.6,-904.7],[13,-1353.3,-422.3,-1366.5,-420.9,-1368.2,-437.4,-1355,-438.8],[9.5,-1236.7,-413.9,-1230.8,-414.4,-1229.6,-401.3,-1235.5,-400.8],[5,-1363.1,-1382.3,-1355.7,-1388.5,-1348.4,-1380.1,-1355.8,-1373.8],[8,1190.9,1296.2,1184.1,1301.6,1181.5,1298.4,1188.2,1292.9],[9,1357.9,-1291.4,1362.1,-1292.7,1363.2,-1288.7,1359.1,-1287.5],[11,-1203.9,-782.4,-1213.3,-780.6,-1215.6,-791.8,-1206.2,-793.6],[4,-1109.2,-219.6,-1105.1,-220,-1104.1,-209.7,-1108.1,-209.3],[5.75,-1215,1265.2,-1206.8,1273.5,-1211.2,1277.7,-1219.4,1269.5],[13,1358.7,1289.8,1343,1290.4,1342.6,1280.7,1358.2,1280],[10,-1209.9,1055,-1189.4,1059.7,-1191.7,1069.3,-1212.2,1064.6],[8,-1124,-312.5,-1123.4,-304.8,-1127.2,-304.5,-1127.8,-312.2],[26.5,-1055.8,1390.7,-1069.1,1391.8,-1069.9,1382.5,-1056.6,1381.4],[6,962.9,1088.9,970,1095.3,963.8,1102.2,956.7,1095.8],[2.5,1398.3,877.6,1379,883,1374.9,868.1,1394.1,862.8],[6.5,31.6,1294.2,25.9,1296.6,20.7,1284.4,26.4,1282],[9.5,-1252.4,-864.5,-1247.3,-847.5,-1256.7,-844.7,-1261.8,-861.8],[7,-1069.7,-445.6,-1057.1,-444.8,-1057.7,-434.9,-1070.4,-435.6],[10.5,453.9,-1355.2,441.1,-1352.7,439.5,-1360.8,452.2,-1363.3],[34,-1275.7,-127.5,-1342.4,-99.8,-1351.5,-155.2,-1263.2,-195.4],[8,-1019.1,-499.9,-1019.7,-490.2,-1029.8,-490.8,-1029.2,-500.5],[2.5,-810.3,-1397.4,-806.1,-1392.6,-811.1,-1388.3,-815.2,-1393.2],[11,-1044,-651.8,-1055.4,-650.2,-1056.6,-659,-1045.3,-660.6],[6.5,1297,-933.6,1287,-927.3,1281.8,-935.5,1291.8,-941.8],[3.5,-1396,-1265.2,-1389.6,-1264.9,-1390.5,-1248.7,-1396.9,-1249],[17.5,-1083.7,-690.9,-1091.5,-690.2,-1092.2,-697.6,-1084.4,-698.4],[12.5,1374.4,-738.2,1358.9,-731.5,1353.8,-743.2,1369.3,-749.9],[5,1397.6,-1284.1,1400.1,-1274.3,1394.5,-1272.8,1392,-1282.6],[2.5,-40,1134.8,-35.8,1141.7,-44.3,1146.9,-45.4,1145.1,-43.2,1143.8,-46.3,1138.7],[4,-1166.6,-640.9,-1162.9,-640.8,-1163,-637.8,-1166.6,-637.9],[6,1044.3,-740.5,1038,-737.1,1030.2,-751,1036.5,-754.5],[10,-1172,-319.4,-1168.1,-319.8,-1167.3,-310,-1171.1,-309.7],[8,5.3,1283.7,-1.9,1288.2,-9.3,1276.6,-2.1,1272.1],[3.5,1150.3,-1029,1158.7,-1010.7,1151.7,-1007.5,1143.3,-1025.8],[5,-1246.9,-955.7,-1243.9,-941.2,-1256.8,-938.7,-1259.7,-953.1],[2.5,870.6,-730.6,891.9,-744.9,901.2,-731.3,879.9,-716.9],[13,-1299.5,-930.9,-1315.1,-926.9,-1319.6,-944.5,-1304,-948.4],[13,-1333.4,-1215.4,-1347.6,-1215.3,-1347.7,-1224.3,-1333.4,-1224.3],[6,-1100.1,-304.3,-1093.7,-304.8,-1092.7,-291.6,-1099.1,-291.1],[2.5,1141,-1332.5,1143.6,-1333.1,1144.7,-1328.2,1142.1,-1327.5],[2.5,1349.4,530.8,1348,543.1,1344.8,542.8,1346.1,530.4],[2.5,1025.1,-818.8,1029.5,-822,1035.1,-814.1,1030.7,-811],[9,1264.1,1279.3,1264,1286,1258.9,1285.9,1259,1279.2],[4.5,-1115.2,-1235.2,-1121.2,-1234.1,-1123.3,-1245.3,-1117.3,-1246.4],[7,1153.9,1312.7,1157.2,1314.9,1155,1318.2,1151.7,1316],[10.5,-1100.6,-449.8,-1101,-443.2,-1112.3,-443.9,-1112,-450.4],[2.5,1251.7,-64.4,1252,-62.2,1246.5,-61.5,1246.2,-63.7],[9,-909,1375.6,-905.7,1376.2,-906.2,1379.4,-909.5,1378.8],[2.5,-1015.8,631.1,-1023.4,632.3,-1024.5,625.1,-1016.9,623.9],[9,-945.7,1392.8,-938.1,1396.1,-940.1,1400.7,-947.7,1397.4],[16.5,-1168,1075.5,-1186.5,1072.5,-1183.5,1054.3,-1165,1057.3],[9.5,-1140.6,-452,-1135.4,-451.7,-1136,-442.4,-1141.1,-442.7],[4.5,981,-581.3,987.2,-575.1,978,-566.1,971.9,-572.3],[9,1339.5,-1277.5,1344.1,-1262.3,1334.4,-1259.4,1330.7,-1271.7,1334.4,-1272.8,1333.6,-1275.7],[16,1376,522.3,1358.8,524,1356.8,503.6,1374,501.9],[5,-1132.5,-375.9,-1132,-369.9,-1137.4,-369.3,-1138,-375.4],[2.75,19.2,1315.7,22,1315.9,21.8,1319.8,19,1319.6],[17,1263.6,951,1257.2,952,1256.3,945.9,1262.7,945],[16,1194,761.4,1186.7,758.5,1187.9,755.6,1195.2,758.5],[2.5,-924.5,894.3,-920.9,892.9,-919.2,897.5,-922.8,898.9],[2.5,881.9,1205.6,887.2,1210.1,883.5,1214.3,878.3,1209.8],[9.5,-1266.6,-1392.4,-1280.3,-1392.5,-1271.9,-1400.9],[5.5,1151.7,1138.8,1156.5,1138.3,1156.8,1142.2,1152,1142.6],[5,1315.6,-785.6,1284.6,-778.9,1280.2,-799.2,1289.3,-801.2,1291.8,-789.6,1313.7,-794.4],[2.5,-714.5,-1213.3,-714.2,-1205.5,-722.4,-1205.2,-722.8,-1213],[6,1287.4,67.3,1289.8,74.3,1281.4,77.2,1279,70.1],[6,-1206.3,-644.4,-1205.8,-641.9,-1204.1,-642.3,-1201.9,-631,-1209.5,-629.5,-1212.2,-643.2],[24.5,-1197.9,1378.4,-1220.8,1388.2,-1227.3,1373.2,-1204.4,1363.4],[12,-1385.8,602.6,-1397.2,606,-1402.1,590,-1390.7,586.5],[6,-1232.8,-1309.9,-1232,-1298.2,-1243.2,-1297.4,-1244.1,-1309.1],[19.5,1234.5,956.6,1236.5,967.8,1228.7,969.2,1226.7,958],[14,1109.6,1344.4,1103.7,1344.2,1103.6,1327.3,1116,1327.2],[7.5,214.7,1302.7,212.9,1289,221.7,1287.8,223.5,1301.6],[7,1105.4,1283.8,1110.3,1283.5,1111.1,1295.2,1106.2,1295.5],[12.5,1251.1,1180,1257.8,1186.7,1251.8,1192.6,1245.2,1186],[6.5,-1353.8,-1113.2,-1372.8,-1112,-1373.4,-1122.2,-1354.4,-1123.3],[2.5,1243.8,-424.4,1255.2,-424.2,1255,-411.5,1243.6,-411.7]],hs:[2,4,2,4,4,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,4,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,4,2,4,2,2,4,2,4,2,2,2,4,4,2,2,2,2,4,4,2,2,2,2,2,4,2,2,4,2,2,4,2,4,2,2,2,2,2,2,2,2,2,2,4,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,4,2,4,2,2,2,2,2,2,2,4,4,2,2,4,2,2,2,2,2,2,4,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,4,2,2,2,2,2,2,4,4,2,2,2,2,4,4,2,2,2,2,2,2,2,2,4,2,2,2,4,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,4,4,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,4,4,4,2,4,2,2,2,2,2,2,2,4,4,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,4,4,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,4,2,4,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,3,2,2,2,2,4,4,4,2,4,2,2,2,4,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,4,2,2,2,2,2,2,4,2,2,2,4,4,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,4,4,2,4,2,2,2,2,2,4,2,4,2,4,4,4,2,2,2,2,2,4,4,2,2,4,2,3,4,4,2,2,2,4,2,2,2,2,2,4,2,2,2,4,2,2,2,4,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,4,2,4,2,2,2,2,2,2,2,2,4,2,4,2,2,2,2,2,4,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,3,2,2,4,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,4,2,2,2,2,2,2,4,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,4,3,2,2,2,2,2,2,2,2,4,2,3,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,4,4,2,4,2,2,2,2,2,2,4,2,2,2,4,2,2,2,2,2,2,4,2,2,2,2,4,2,4,2,2,4,2,2,2,3,4,4,2,2,2,4,2,2,2,4,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,2,2,2,2,4,4,4,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,4,2,4,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,2,2,2,2,2,4,2,2,4,2,4,4,2,2,2,4,4,2,2,2,4,2,4,2,2,4,4,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,4,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,4,2,4,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,4,4,2,2,2,2,2,2,2,2,4,2,4,2,2,2,4,2,2,2,2,4,2,2,2,2,2,2,2,2,2,4,2,2,2,4,2,2,4,2,4,2,2,2,2,4,2,2,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,4,2,4,2,2,2,2,2,4,2,2,2,2,4,2,2,2,4,2,4,2,4,2,2,2,2,2,4,2,2,2,2,2,2,2,4,4,2,4,4,2,4,2,2,2,4,2,2,2,4,2,2,2,2,2,4,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,4,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,4,2,4,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,4,4,4,2,4,2,2,4,2,2,4,2,2,2,4,2,2,2,2,4,4,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,2,4,2,2,2,2,2,4,2,4,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,4,4,2,2,2,2,2,2,2,2,2,2,2,2,2,4,4,4,4,2,2,2,4,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,4,4,4,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,4,4,2,2,2,4,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,4,2,4,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,3,2,2,2,4,2,2,2,2,4,2,4,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,4,2,4,2,2,4,4,2,2,4,2,2,2,2,2,2,2,2,4,2,2,2,4,2,4,2,2,2,4,4,2,4,2,2,2,2,4,2,2,2,2,4,4,2,2,4,4,2,4,2,2,2,2,4,2,2,2,4,2,2,4,4,2,2,2,2,2,4,2,2,2,2,4,2,2,2,2,2,4,2,2,2,2,2,2,4,2,2,2,2,2,2,4,2,2,2,4,2,2,2,4,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,4,2,2,2,2,2,4,2,4,2,4,2,2,2,2,2,2,4,2,2,2,2,2,2,2,4,4,2,4,2,2,4,2,2,2,2,4,2,2,4,2,2,3,2,4,2,2,4,4,2,2,2,2,4,2,2,4,2,4,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,4,2,2,2,4,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,4,4,2,2,2,2,2,4,2,2,2,4,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,4,2,4,4,2,2,2,2,2,4,2,4,2,2,2,4,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,3,2,4,2,2,2,2,2,4,2,2,4,2,4,2,2,4,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,4,2,2,2,2,2,4,2,4,4,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,4,2,2,2,2,4,2,2,2,4,2,2,2,4,2,2,2,2,2,2,4,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,4,2,2,2,2,2,2,2,4,2,2,2,2,4,2,2,4,2,2,4,4,4,2,4,2,2,2,4,2,4,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,4,2,4,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,4,2,2,2,2,2,4,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,4,2,2,2,2,2,2,2,4,4,2,2,4,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,4,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,4,2,4,4,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,4,2,2,2,2,2,4,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,4,2,4,2,2,4,2,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,4,4,4,2,2,2,2,4,2,2,4,4,4,4,2,2,4,2,2,2,2,4,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,4,4,2,2,2,2,4,4,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,4,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,4,2,2,2,2,2,4,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,4,4,2,4,2,2,2,4,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,4,2,2,2,2,2,4,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,4,2,2,2,2,2,2,4,2,2,2,2,4,2,2,4,2,2,2,2,4,2,4,2,4,2,2,4,2,2,2,4,4,2,2,4,2,4,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,4,2,4,2,2,2,4,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,4,2,2,4,4,2,4,4,2,2,2,4,4,4,4,2,2,2,4,4,2,2,4,2,2,2,4,2,2,2,2,2,2,4,2,4,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,3,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,4,4,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,4,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,4,2,2,4,2,4,2,2,2,2,2,4,2,2,2,2,2,2,2,2,4,2,2,2,4,2,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,4,2,2,2,2,4,2,4,2,2,2,2,2,2,2,2,2,2,4,2,2,2,4,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,4,4,2,4,2,2,2,4,2,2,2,2,2,4,2,2,4,2,2,2,2,4,2,2,2,4,2,2,2,2,4,2,2,2,2,2,4,4,2,2,4,2,2,2,2,4,2,2,2,2,2,2,2,2,4,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,4,2,4,2,2,4,2,2,2,2,2,2,4,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,4,2,2,2,2,4,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,4,4,2,2,2,2,4,2,2,4,4,4,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,4,2,2,4,2,2,2,2,4,2,2,2,2,2,2,4,2,2,2,2,2,2,4,2,2,2,2,2,2,2,4,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,4,2,4,2,2,2,2,2,2,4,2,2,2,2,2,2,3,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,4,2,2,2,4,2,2,2,2,2,2,2,4,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,4,4,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,4,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,4,2,4,2,2,2,2,2,2,2,2,2,2,4,2,2,4,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,4,2,2,2,2,2,2,4,2,2,2,2,2,2,4,2,2,2,2,2,2,4,2,2,2,4,4,4,2,2,2,2,4,2,4,2,2,2,2,2,2,2,2,2,2,4,4,2,2,2,4,2,2,2,2,2,2,2,2,2,2,2,4],hb:[[9.8,23.1],null,[1.3,14.6],null,null,[2.8,16.1],[1.8,15.1],[13.3,26.6],[0,13.1],[0,10.1],[0,11.1],[5.3,18.6],[0,10.6],[.8,14.1],[1.3,14.6],null,[0,10.1],[0,12.6],[10.3,23.6],[1.8,15.1],[0,12.1],null,[9.3,22.6],[.3,13.6],[8.3,21.6],[7.3,20.6],[11.3,24.6],[0,12.1],[0,10.6],[.3,13.6],[20.8,34],[.3,13.6],[8.8,22.1],[.8,14.1],[3.3,16.6],[2.8,16.1],[0,10.1],[0,11.6],[3.8,17.1],[2.8,16.1],[2.8,16.1],null,[2.8,16.1],[7.3,20.6],null,[5.3,18.6],[0,9.6],[6.3,19.6],null,[4.3,17.6],[3.3,16.6],[2.3,15.6],[0,12.1],[3.8,17.1],[1.8,15.1],[0,12.6],null,[2.3,15.6],[.8,14.1],[0,12.1],[3.3,16.6],[0,12.6],[11.8,25.1],[0,10.1],[4.8,18.1],[0,11.1],[4.8,18.1],[13.8,27.1],[4.8,18.1],null,[3.3,16.6],[.3,13.6],[0,10.1],null,[0,9.6],null,[26.8,40],[2.8,16.1],null,[0,11.6],null,[.8,14.1],[0,11.6],[5.3,18.6],null,null,[6.8,20.1],[0,11.1],[16.8,30.1],[0,12.6],null,null,[4.3,17.6],[.3,13.6],[0,13.1],[.8,14.1],[0,13.1],null,[4.8,18.1],[2.8,16.1],null,[.3,13.6],[2.3,15.6],null,[7.8,21.1],null,[0,13.1],[.3,13.6],[0,10.1],[0,12.1],[9.3,22.6],[9.3,22.6],[7.3,20.6],[0,13.1],[2.3,15.6],[9.8,23.1],null,[7.3,20.6],null,[4.8,18.1],[0,10.1],[0,12.6],[1.3,14.6],[1.8,15.1],[0,13.1],[6.3,19.6],[0,10.1],[0,11.8],[.8,14.1],[.8,14.1],[5.3,18.6],[0,10.1],[0,10.1],[0,12.1],[5.8,19.1],[.3,13.6],[2.3,15.6],[6.3,19.6],[2.8,16.1],[2.8,16.1],[4.8,18.1],[6.8,20.1],null,[5.8,19.1],[8.3,21.6],[2.3,15.6],[22.3,35.5],null,[0,10.6],null,[1.8,15.1],[0,10.6],[0,12.6],[1.3,14.6],[0,9.6],[3.8,17.1],[0,11.1],null,null,[1.8,15.1],[.8,14.1],null,[1.3,14.6],[6.3,19.6],[2.8,16.1],[0,9.6],[0,12.1],[.3,13.6],null,null,[3.8,17.1],[4.8,18.1],[0,12.1],[11.3,24.6],[3.3,16.6],[3.8,17.1],[5.8,19.1],[8.8,22.1],[11.3,24.6],[2.3,15.6],[1.3,14.6],[0,10.6],null,[0,10.1],[0,12.6],[6.8,20.1],[0,10.6],[3.3,16.6],[7.3,20.6],[7.3,20.6],[0,12.6],[0,13.1],[.8,14.1],[0,10.1],[.8,14.1],[1.3,14.6],[0,11.1],[.8,14.1],[1.8,15.1],[0,13.1],null,[8.3,21.6],[1.5,14.8],null,[0,13.1],[6.8,20.1],[0,12.6],null,[0,9.6],[1.3,14.6],[.3,13.6],[7.3,20.6],[2.3,15.6],[0,9.6],null,null,[0,10.6],[3.8,17.1],[5.8,19.1],[6.8,20.1],null,null,[2.8,16.1],[2.3,15.6],[3.8,17.1],[2.3,15.6],[3.8,17.1],[0,11.6],[0,10.8],[2.3,15.6],null,[1.8,15.1],[.3,13.6],[0,12.6],null,[3.3,16.6],[0,12.1],[3.3,16.6],[0,10.1],[0,11.1],[3.8,17.1],[1.8,15.1],[7.3,20.6],[10.3,23.6],null,[2.3,15.6],[0,11.1],[0,9.6],[1.3,14.6],[1.8,15.1],[19.3,32.5],null,null,[12.8,26.1],[.8,14.1],[0,13.1],[1.3,14.6],[0,11.6],null,[0,12.6],[2.3,15.6],[0,10.1],[0,12.1],[5.3,18.6],[0,11.1],[.8,14.1],[.8,14.1],[18.3,31.6],[6.8,20.1],null,null,null,[2.3,15.6],null,[8.8,22.1],[0,12.1],[3.3,16.6],[8.8,22.1],[6.8,20.1],[1.8,15.1],[4,17.3],null,null,[5.8,19.1],[2.8,16.1],[2.3,15.6],[9.3,22.6],null,[6.8,20.1],[2.3,15.6],[0,13.1],[1.8,15.1],[0,11.1],[8.3,21.6],[0,10.1],[3.8,17.1],[0,9.6],[1.3,14.6],[4.8,18.1],[0,10.6],[10.3,23.6],[.3,13.6],[5.8,19.1],[9.3,22.6],[9.8,23.1],null,[0,11.6],[.3,13.6],[0,9.6],[0,10.1],[0,11.1],[2.8,16.1],[9.8,23.1],[0,9.6],null,[23.3,36.5],[0,10.6],null,[0,9.6],[2.8,16.1],[5.8,19.1],[0,12.1],[0,12.1],[0,11.6],[0,12.1],[0,10.1],[20.8,34],[1.3,14.6],[0,12.6],[0,11.6],[0,12.1],[7.8,21.1],[4.3,17.6],[0,13.1],[9.3,22.6],null,[0,11.6],[7.3,20.6],null,[5.8,19.1],[3.8,17.1],[0,12.1],[7.8,21.1],[1.8,15.1],null,null,[1.3,14.6],[6.8,20.1],[.3,13.6],[5.3,18.6],[3.3,16.6],[10.3,23.6],[9.3,22.6],[6.3,19.6],null,[10.8,24.1],[0,10.6],[0,12.6],[0,11.6],[1.8,15.1],[4.8,18.1],[4.3,17.6],[4.8,18.1],[4.8,18.1],[1.8,15.1],null,[6.8,20.1],[11.3,24.6],null,[5.8,19.1],[.3,13.6],[4.8,18.1],[1.3,14.6],[0,12.6],[.3,13.6],[0,10.1],[4.3,17.6],[4.3,17.6],[0,11.6],[0,11.6],[2.3,15.6],[.3,13.6],[.8,14.1],null,[10.3,23.6],[1.3,14.6],[0,12.6],[8.8,22.1],[2.8,16.1],[.8,14.1],[8.8,22.1],[0,10.1],[2.8,16.1],[0,9.6],[0,13.1],null,[5.8,19.1],null,[2.3,15.6],[.8,14.1],[5.8,19.1],[.8,14.1],[1.8,15.1],[2.3,15.6],[1.3,14.6],[.3,13.6],[1.3,14.6],[6.8,20.1],null,[6.3,19.6],[1.3,14.6],[12.3,25.6],[0,12.1],null,[4.8,18.1],[7.3,20.6],[0,12.6],[0,12.1],null,null,null,[0,11.6],null,[3.8,17.1],[4.8,18.1],[6.3,19.6],null,[2.3,15.6],[0,13.1],[0,11.1],[0,10.6],[3.8,17.1],[9.8,23.1],[2.3,15.6],null,null,[3.3,16.6],[1.8,15.1],[0,12.6],[4.8,18.1],[0,10.1],[0,11.1],[1.8,15.1],[5.3,18.6],[0,9.6],[8.3,21.6],null,null,[4.3,17.6],[4.8,18.1],[0,11.3],[0,10.1],[3.8,17.1],[0,12.6],[0,12.1],[3.3,16.6],[1.3,14.6],null,[5.3,18.6],[6.3,19.6],[3.3,16.6],[1.3,14.6],[6.3,19.6],[2.3,15.6],[0,10.6],[1.8,15.1],[0,10.6],[7.8,21.1],[0,12.1],[0,9.6],[.3,13.6],[6.8,20.1],null,[1.3,14.6],[7.8,21.1],[1.8,15.1],[1,14.3],[0,11.1],[2.3,15.6],[0,12.6],[9.8,23.1],[3.8,17.1],[0,13.1],[6.8,20.1],[7.3,20.6],null,[0,11.1],[1.3,14.6],[4.3,17.6],[3.8,17.1],[.8,14.1],[5.3,18.6],[7.3,20.6],[0,10.1],[0,12.1],[5.8,19.1],[6.8,20.1],[2.8,16.1],null,[1.3,14.6],[2.3,15.6],[6.8,20.1],[20.8,34],[0,9.6],null,[0,12.1],[.3,13.6],[4.8,18.1],[0,11.6],[0,11.6],[3.8,17.1],null,[6.3,19.6],[0,10.1],[3.3,16.6],null,null,[0,9.6],[.3,13.6],[.8,14.1],[1.3,14.6],[4.3,17.6],null,[6.8,20.1],[8.8,22.1],null,[14.8,28.1],[0,11.1],[4.3,17.6],[.3,13.6],[2.8,16.1],[7.3,20.6],[13.3,26.6],[0,10.1],null,null,[6.8,20.1],null,[0,10.1],[.8,14.1],[2.8,16.1],[3.8,17.1],[2.8,16.1],null,[3.8,17.1],null,[5.8,19.1],null,null,null,[4.8,18.1],[3.8,17.1],[1.3,14.6],[.3,13.6],[.3,13.6],null,null,[7.8,21.1],[.8,14.1],null,[0,12.1],null,null,null,[6.3,19.6],[7.3,20.6],[.3,13.6],null,[5.8,19.1],[1.3,14.6],[3.8,17.1],[1.3,14.6],[0,9.6],null,[0,12.1],[1.3,14.6],[0,9.6],null,[0,11.1],[0,13.1],[0,12.6],null,[0,11.1],[0,10.1],[0,11.1],[0,12.1],[0,12.1],[3.3,16.6],[1.8,15.1],null,null,[3.3,16.6],[3.8,17.1],[0,10.6],[0,12.1],[4.8,18.1],[0,11.6],null,[0,10.6],null,[0,10.1],[.3,13.6],[0,11.6],[5.8,19.1],[.8,14.1],[.3,13.6],[0,9.6],[8.3,21.6],null,[8.3,21.6],null,[3.3,16.6],[.3,13.6],[0,12.6],[0,12.1],[.3,13.6],null,[.3,13.6],[0,10.6],[2.8,16.1],[3.3,16.6],[0,11.1],[6.8,20.1],[0,12.1],[1.8,15.1],null,[8.3,21.6],[0,12.6],[0,10.1],[1.8,15.1],[.3,13.6],[2.3,15.6],null,[0,13.1],[0,9.6],null,[8.3,21.6],[1.3,14.6],[0,9.6],[4.3,17.6],[3.3,16.6],[0,12.1],[0,12.1],[0,9.6],[0,10.6],[8.3,21.6],null,[0,11.1],[0,10.1],[.8,14.1],[0,11.1],[10.3,23.6],[0,10.1],[4.3,17.6],null,[0,11.6],[0,11.1],null,[9.3,22.6],[1.3,14.6],[0,10.6],[.3,13.6],[0,12.6],[0,12.6],[7.3,20.6],[0,10.6],[1.3,14.6],[2.3,15.6],[3.8,17.1],[7.3,20.6],[.8,14.1],[0,13.1],[0,10.6],null,[1.8,15.1],[0,11.1],[.3,13.6],[4.8,18.1],null,[0,13.1],[0,12.6],[0,11.1],[0,13.1],[0,12.1],[8.3,21.6],null,[5.3,18.6],[0,11.6],[.3,13.6],null,[.8,14.1],[0,11.6],null,[0,11.1],[0,12.1],[0,13.1],[0,13.1],[4.3,17.6],[0,10.6],[8.3,21.6],[1.8,15.1],[5.8,19.1],[0,10.6],null,null,[8.8,22.1],[0,10.1],[0,11.1],[0,11.1],[0,13.1],[2.8,16.1],[0,12.6],[0,10.6],[1.8,15.1],[10.3,23.6],[0,11.6],[0,11.6],[9.8,23.1],[0,11.6],[0,10.6],[0,11.3],[.8,14.1],null,[1.3,14.6],[1.8,15.1],null,null,[6.3,19.6],[0,12.6],[8.8,22.1],[.3,13.6],[0,12.6],[0,10.6],[12.3,25.6],[0,12.6],null,[7.3,20.6],null,null,[1.3,14.6],[16.3,29.6],[1.8,15.1],[1.8,15.1],[2.8,16.1],[7.8,21.1],[8.3,21.6],[0,11.6],[20.3,33.5],[0,11.6],[7.8,21.1],[4.3,17.6],[0,12.1],[2.8,16.1],[1.8,15.1],null,[0,10.1],[0,13.1],[.8,14.1],[0,11.1],[0,13.1],null,null,[0,13.1],null,[0,12.1],[10.8,24.1],[6.8,20.1],[0,9.6],[1.8,15.1],[3.8,17.1],null,[1.8,15.1],[12.8,26.1],[30.3,43.5],null,[0,11.1],[0,11.6],[7.8,21.1],[4.8,18.1],[3.8,17.1],[0,10.1],null,[4.3,17.6],[4.3,17.6],[0,12.1],[0,11.1],null,[4.8,18.1],null,[1.3,14.6],[.8,14.1],null,[0,12.1],[0,12.6],[5.3,18.6],null,null,null,[0,9.6],[4.3,17.6],[9.3,22.6],null,[0,10.1],[0,12.6],[4.3,17.6],null,[2.3,15.6],[11.3,24.6],[5.3,18.6],[4.3,17.6],[0,12.1],[.3,13.6],[3.8,17.1],null,null,[29.8,43],[0,13.1],[10.8,24.1],[2.3,15.6],[1.8,15.1],[5.8,19.1],[0,12.1],[22.8,36],[0,9.6],null,[0,10.1],[1.8,15.1],null,[0,11.6],[0,11.6],[0,12.6],[6.8,20.1],[0,9.6],[5.3,18.6],[4.8,18.1],[5.8,19.1],[0,10.1],[7.3,20.6],[5.3,18.6],[2.8,16.1],[0,13.1],[0,12.1],[4.8,18.1],[0,10.1],[8.8,22.1],[0,11.6],[0,10.6],[1.3,14.6],[.3,13.6],null,[10.8,24.1],[6.8,20.1],[0,9.6],[2.8,16.1],[1.8,15.1],[5.3,18.6],[0,10.6],[11.8,25.1],[0,13.1],[.8,14.1],[0,12.1],[11.3,24.6],[2.8,16.1],[0,10.6],null,[0,12.6],[.3,13.6],null,[12.3,25.6],[4.8,18.1],null,[13.3,26.6],[14.8,28.1],[0,11.1],[4.3,17.6],[1.8,15.1],[4.8,18.1],[0,11.1],[0,10.6],[0,11.6],[9.8,23.1],[2.8,16.1],[6.8,20.1],[0,12.6],[.3,13.6],[0,10.1],[3.3,16.6],[0,12.1],null,null,[3.3,16.6],[3.8,17.1],[6.8,20.1],[0,11.1],[2.8,16.1],[0,10.6],[6.8,20.1],[4.8,18.1],[2.8,16.1],[0,12.1],null,null,null,[0,12.6],[0,12.6],[0,11.1],[7.8,21.1],[0,10.6],[2.3,15.6],[2.8,16.1],[.8,14.1],[0,10.6],null,[0,12.1],[.8,14.1],[1.3,14.6],[0,12.6],[0,10.6],[.8,14.1],[6.8,20.1],[0,10.6],[0,11.6],[10.3,23.6],null,[5.3,18.6],[4.5,17.8],[0,9.6],[0,12.1],[0,12.6],[1.8,15.1],[3.3,16.6],null,[2.8,16.1],null,[4.8,18.1],[0,13.1],[4.3,17.6],[.8,14.1],[2.8,16.1],[2.3,15.6],[0,10.6],[1.8,15.1],[0,12.6],[2.3,15.6],null,[.3,13.6],[0,9.6],[0,10.6],[.3,13.6],[0,13.1],[3.3,16.6],[.8,14.1],[0,11.6],[2.3,15.6],[4.3,17.6],[0,10.1],[3.8,17.1],[5.8,19.1],[0,10.1],null,null,[0,10.6],[4.8,18.1],[.3,13.6],[0,12.1],[1.8,15.1],[0,10.6],[3.8,17.1],[0,11.1],[1.3,14.6],[1.8,15.1],[0,10.1],null,[0,12.1],[3.3,16.6],null,[9.3,22.6],null,null,[6.3,19.6],[0,12.6],[1.3,14.6],null,null,[11.3,24.6],[.3,13.6],[4.3,17.6],null,[0,10.1],null,[4.3,17.6],[6.8,20.1],null,null,null,[13.8,27.1],[0,12.6],[.8,14.1],[0,10.1],[14.3,27.6],[4.3,17.6],[0,11.1],[6.8,20.1],[0,13.1],[0,11.1],[4.8,18.1],[5.8,19.1],null,[0,13.1],[0,13.1],null,[0,11.6],null,[12.8,26.1],[0,12.1],null,[1.8,15.1],[0,11.6],[1.8,15.1],[4.3,17.6],[6.3,19.6],[0,11.6],[.8,14.1],[0,10.1],[1.3,14.6],[0,11.1],[9.3,22.6],[4.8,18.1],[0,10.1],[0,9.6],[0,12.6],null,[0,12.1],[1.3,14.6],[0,10.6],null,[0,10.1],null,null,[0,9.6],[1.3,14.6],[3.3,16.6],[2.8,16.1],[2.8,16.1],[0,12.1],[0,12.1],[3.3,16.6],[0,11.1],[3.8,17.1],[0,13.1],[0,9.6],[33.8,47],[5.3,18.6],[.3,13.6],null,[3.3,16.6],[0,11.6],[1.8,15.1],[0,11.6],null,[6.8,20.1],[0,12.1],[0,10.6],[2.3,15.6],[.3,13.6],[3.8,17.1],[0,10.6],[.3,13.6],[.3,13.6],[5.8,19.1],[3.3,16.6],[4.3,17.6],[4.3,17.6],[4.8,18.1],null,null,null,[2.3,15.6],[0,9.6],[0,10.6],[4.8,18.1],[1.3,14.6],[5.3,18.6],[15.3,28.6],[2.3,15.6],null,[0,11.1],null,[5.3,18.6],[10.3,23.6],[1.8,15.1],null,[7.8,21.1],[.3,13.6],[1.3,14.6],[15.8,29.1],null,[0,13.1],[0,13.1],[1.3,14.6],[0,13.1],[2.8,16.1],[3.3,16.6],[0,11.6],[0,12.6],[0,12.6],null,[0,13.1],[4.3,17.6],[13.8,27.1],null,[0,13.1],[0,11.1],null,[0,13.1],null,[6.8,20.1],[0,12.1],[10.3,23.6],[0,9.6],null,[0,9.6],[0,13.1],[0,10.1],[8.3,21.6],[.8,14.1],[0,12.1],[2.3,15.6],[8.8,22.1],[3.8,17.1],null,null,[1.3,14.6],[13.8,27.1],[1.3,14.6],[2.8,16.1],[0,13.1],[8.3,21.6],null,[0,10.1],[4.3,17.6],[0,12.6],[.3,13.6],[9.8,23.1],[0,10.1],[0,11.6],[0,10.1],[0,10.6],[0,12.6],[3.8,17.1],[.8,14.1],null,[.3,13.6],[2.8,16.1],null,[3.8,17.1],[2.8,16.1],[0,12.1],[0,9.6],[5.8,19.1],[.8,14.1],null,[0,11.1],null,[0,12.6],[2.3,15.6],[0,9.6],[.8,14.1],[.8,14.1],null,[9.8,23.1],[0,11.1],[0,11.6],[0,13.1],null,[0,11.6],[.8,14.1],[0,12.6],null,[3.3,16.6],null,[0,11.6],null,[0,11.6],[0,11.6],[4.3,17.6],[0,13.1],[5.3,18.6],null,[19.3,32.5],[0,11.1],[0,9.6],[.8,14.1],[0,11.1],[10.3,23.6],[1.3,14.6],null,null,[1.3,14.6],null,null,[6.8,20.1],null,[0,10.1],[.3,13.6],[10.3,23.6],null,[6.3,19.6],[0,10.1],[5.3,18.6],null,[5.8,19.1],[0,9.6],[0,10.6],[5.8,19.1],[1.3,14.6],null,[20.8,34],[0,10.6],[0,13.1],[0,9.6],[5.8,19.1],[8.8,22.1],null,[0,12.6],[0,10.1],null,[0,11.1],[0,12.1],[1.8,15.1],[1.8,15.1],[0,10.6],[.3,13.6],[0,12.6],[0,11.6],null,[0,11.1],[0,11.1],[3.3,16.6],null,[0,11.6],[4.8,18.1],null,[11.8,25.1],[3.3,16.6],[1.8,15.1],[.3,13.6],[0,12.6],[.8,14.1],[6.3,19.6],[.3,13.6],[0,12.1],null,[9.8,23.1],[13.3,26.6],[2.3,15.6],[0,12.1],[0,13.1],[.3,13.6],[3.8,17.1],[0,13.1],null,[0,11.6],null,[0,12.6],[0,12.1],[0,13.1],null,[.8,14.1],[0,13.1],null,[0,13.1],[23.3,36.5],[3.3,16.6],[6.8,20.1],[.3,13.6],[0,12.1],[.3,13.6],[0,9.6],[0,13.1],[0,9.6],[.3,13.6],[2.3,15.6],[0,10.1],[7.8,21.1],[9.8,23.1],[7.8,21.1],[8.8,22.1],[0,12.1],[4.3,17.6],[1.3,14.6],[6.8,20.1],[2.8,16.1],[0,10.1],[7.3,20.6],[2.8,16.1],[0,9.6],null,[0,11.3],[8.3,21.6],[2.8,16.1],[0,10.1],[0,12.1],[0,12.6],[0,13.1],[7.8,21.1],[0,13.1],null,null,null,[0,10.1],null,[2.3,15.6],[10.8,24.1],null,[3.8,17.1],[0,10.6],null,[6.3,19.6],[6.8,20.1],[0,12.1],null,[.8,14.1],[2.8,16.1],[1.3,14.6],[2.3,15.6],null,null,[0,9.6],[1.3,14.6],[1.8,15.1],[.3,13.6],[8.8,22.1],[3.8,17.1],[0,12.1],[2.3,15.6],[12.8,26.1],null,[4.8,18.1],[12.8,26.1],[4.3,17.6],[0,12.1],[5.8,19.1],[1.3,14.6],[7.3,20.6],[9.8,23.1],[4.8,18.1],[3.8,17.1],[0,11.6],[2.8,16.1],null,null,[8.3,21.6],[0,12.1],[1.3,14.6],[2.3,15.6],[0,11.1],[0,10.6],[24.3,37.5],[4.3,17.6],null,null,[7.3,20.6],[0,10.1],[0,13.1],[11.3,24.6],[8.8,22.1],[0,11.1],[3.3,16.6],null,[0,10.6],[5.8,19.1],[.8,14.1],[0,9.6],[3.8,17.1],null,[0,10.6],null,[0,9.6],[7.3,20.6],[0,11.6],null,[.3,13.6],[0,11.1],null,[0,10.6],[3.8,17.1],[5.8,19.1],[0,10.1],[0,12.1],[4.3,17.6],[7.3,20.6],[2.3,15.6],[0,10.1],[.8,14.1],null,[0,12.1],[3.8,17.1],[.8,14.1],[3.8,17.1],null,null,[0,9.6],[0,11.1],[0,11.1],[0,10.6],[0,12.1],[0,10.6],[0,12.1],[0,12.1],[.8,14.1],[0,10.1],[4.8,18.1],[5.8,19.1],[0,10.1],null,null,null,null,[2.3,15.6],[0,10.6],[8.8,22.1],null,[2.8,16.1],[0,11.1],[.8,14.1],[3.3,16.6],[0,11.6],[1.8,15.1],[0,11.1],[.3,13.6],null,[2.3,15.6],[0,12.3],[4.8,18.1],[3.8,17.1],[6.8,20.1],[5.3,18.6],[0,10.6],[.3,13.6],[12.8,26.1],[5.3,18.6],[6.8,20.1],[0,10.6],[0,13.1],[8.8,22.1],[4.8,18.1],[3.8,17.1],[0,11.8],null,[5.3,18.6],[0,13.1],[0,12.6],[0,11.6],[0,11.1],[0,13.1],[9.3,22.6],[10.8,24.1],[26.8,40],[.3,13.6],[0,11.1],null,null,null,null,[7.8,21.1],[0,10.1],[5.3,18.6],[1.8,15.1],[0,12.1],[17.8,31.1],[6.3,19.6],[10.3,23.6],[1.8,15.1],[3.8,17.1],[1.8,15.1],[4.8,18.1],[0,12.1],[6.8,20.1],null,[4.8,18.1],[2.8,16.1],[0,13.1],[0,11.1],[3.3,16.6],[8.8,22.1],null,null,[10.8,24.1],[0,13.1],[0,10.1],null,[.8,14.1],[0,10.6],[0,12.6],[0,11.1],[5.8,19.1],[2.3,15.6],[0,10.1],[5.3,18.6],null,[0,9.6],[0,13.1],null,[0,12.6],[5.3,18.6],[0,13.1],[0,13.1],[4.8,18.1],[4.3,17.6],[4.3,17.6],[4.3,17.6],[6.8,20.1],null,[4.3,17.6],[4.8,18.1],[0,10.6],[.8,14.1],[0,12.6],null,[4.3,17.6],[12.3,25.6],[2.8,16.1],[0,11.6],[.3,13.6],[0,12.1],[5.8,19.1],[3.8,17.1],[1.3,14.6],[7.3,20.6],[0,10.1],[18.8,32],[0,10.1],null,[10.3,23.6],[0,12.1],[0,13.1],[5.8,19.1],[3.3,16.6],null,[1.8,15.1],null,[3.3,16.6],[16.8,30.1],[1.8,15.1],[.3,13.6],null,[0,13.1],[7.3,20.6],[3.8,17.1],[5.8,19.1],[7.3,20.6],[14.3,27.6],[5.3,18.6],[0,9.6],[.8,14.1],[2.8,16.1],[4.8,18.1],[0,10.1],[3.8,17.1],[10.3,23.6],[13.8,27.1],[0,9.6],[4.3,17.6],null,[0,12.1],[3.3,16.6],[6.3,19.6],[7.8,21.1],[1.3,14.6],[0,13.1],[0,12.6],null,[5.8,19.1],[.3,13.6],[0,13.1],[1.3,14.6],[0,10.1],[0,10.6],[2.8,16.1],[6.3,19.6],[0,12.6],[.3,13.6],[4.8,18.1],[2.3,15.6],[0,10.1],null,[4.8,18.1],[5.8,19.1],[0,13.1],null,[0,11.1],[2.3,15.6],[0,11.1],[0,13.1],[2.8,16.1],[3.8,17.1],[0,12.6],[10.8,24.1],[.8,14.1],[2.3,15.6],[0,9.6],[0,10.1],[0,10.1],[.3,13.6],[3.3,16.6],[3.8,17.1],[0,13.1],[4.8,18.1],[0,9.6],[2.8,16.1],[2.3,15.6],[0,11.1],[1.3,14.6],[0,12.1],null,[0,10.6],[1.3,14.6],[0,9.6],null,[0,11.6],[0,9.6],[1.3,14.6],[0,13.1],null,[.8,14.1],null,[3.5,16.8],[1.8,15.1],[0,11.6],[0,11.1],[.3,13.6],[8.8,22.1],[0,13.1],[0,13.1],[.5,13.8],null,[3.8,17.1],[3.8,17.1],[8.3,21.6],[0,11.1],[7.3,20.6],[0,12.6],[2.3,15.6],[0,10.6],[6.3,19.6],null,[.3,13.6],null,[0,12.1],[1.3,14.6],null,null,[.8,14.1],[3.8,17.1],null,[0,13.1],[5.8,19.1],[.3,13.6],[0,12.1],[0,12.6],[2.8,16.1],[0,10.1],[4.3,17.6],null,[2.3,15.6],[0,12.6],[7.8,21.1],null,[.8,14.1],null,[4.3,17.6],[3.8,17.1],[8.3,21.6],null,null,[0,10.6],null,[0,13.1],[14.8,28.1],[0,11.6],[0,12.6],null,[0,11.1],[0,12.1],[4.8,18.1],[0,10.1],null,null,[3.8,17.1],[5.3,18.6],null,null,[9.3,22.6],null,[0,10.6],[1.3,14.6],[0,12.1],[5,18.3],null,[4.3,17.6],[6.8,20.1],[1.3,14.6],null,[1.8,15.1],[2.8,16.1],null,null,[12.8,26.1],[0,13.1],[5.8,19.1],[0,13.1],[11.8,25.1],null,[0,9.6],[6.8,20.1],[.3,13.6],[0,10.6],null,[10.3,23.6],[8.3,21.6],[0,12.6],[5.3,18.6],[2.3,15.6],null,[2.3,15.6],[.3,13.6],[0,12.1],[0,11.1],[4.3,17.6],[8.3,21.6],null,[.3,13.6],[1.3,14.6],[1.8,15.1],[8.8,22.1],[0,10.6],[0,12.6],null,[0,12.6],[0,13.1],[0,10.6],null,[0,10.1],[5.3,18.6],[8.3,21.6],null,[4.3,17.6],null,[3.8,17.1],[0,11.6],[0,13.1],[6.8,20.1],[5.3,18.6],[0,12.6],[0,13.1],[0,10.6],[.8,14.1],[31.3,44.5],[0,9.6],[0,13.1],null,[4.3,17.6],[0,9.6],[5.8,19.1],[.8,14.1],[0,11.1],[.3,13.6],[0,12.1],null,[5.8,19.1],[.3,13.6],[5.8,19.1],[0,12.6],[0,12.1],null,[10.3,23.6],null,[14.8,28.1],null,[0,10.1],[0,11.1],[6.3,19.6],[3.8,17.1],[0,12.1],[0,10.1],null,[8.3,21.6],[0,9.6],[1.3,14.6],[0,11.1],[5.3,18.6],[0,9.6],[0,10.1],null,null,[10.3,23.6],null,[10.8,24.1],[5.8,19.1],null,[0,10.6],[6.8,20.1],[.3,13.6],[8.8,22.1],null,[0,13.1],[.8,14.1],null,[1.3,14.6],[0,11.1],null,[5.8,19.1],null,[0,11.1],[4.8,18.1],null,null,[4.3,17.6],[4.3,17.6],[9.8,23.1],[0,12.1],null,[9.3,22.6],[.8,14.1],null,[0,11.6],null,[3.8,17.1],[0,11.6],[0,13.1],[16.8,30.1],[3.8,17.1],[0,12.6],[0,9.6],null,[0,12.1],[0,13.1],[10.8,24.1],[0,11.1],[.3,13.6],[0,13.1],[2.3,15.6],null,[0,11.6],[1.3,14.6],null,[0,11.1],[5.3,18.6],[0,12.6],[0,13.1],[.3,13.6],[9.3,22.6],[0,10.1],[1.8,15.1],[0,11.6],[6.3,19.6],[0,10.6],null,[0,12.1],[0,10.6],null,[3.8,17.1],[0,13.1],[3.3,16.6],null,[0,9.6],[.8,14.1],[0,11.6],[0,10.1],[.8,14.1],[0,11.1],[5.8,19.1],[0,12.6],[8.8,22.1],[0,12.1],[0,13.1],[0,9.6],[4.3,17.6],[0,10.1],[4.3,17.6],[0,10.1],[10.3,23.6],[4.8,18.1],[1.3,14.6],null,[2.8,16.1],[0,11.6],[5.3,18.6],[7.3,20.6],null,[0,12.6],[2.8,16.1],[3.5,16.8],[3.8,17.1],[7.3,20.6],[0,12.1],[.3,13.6],[0,10.1],[2.8,16.1],[3.8,17.1],[1.3,14.6],[0,13.1],null,null,[0,11.6],[0,11.6],[0,11.6],[0,12.6],[3.3,16.6],[4.8,18.1],[2.8,16.1],[6.8,20.1],[0,12.1],[3.8,17.1],[5.8,19.1],[2.8,16.1],[5.3,18.6],[2.3,15.6],null,null,[6.3,19.6],[.3,13.6],[5.3,18.6],null,[0,13.1],[20.3,33.5],[2.8,16.1],[3.8,17.1],[0,12.6],[0,9.6],[1.8,15.1],null,[0,12.6],[4.3,17.6],[0,11.1],[0,11.1],[0,10.1],[.3,13.6],[3.3,16.6],[6.3,19.6],null,null,[4.8,18.1],[0,11.6],[0,12.1],[0,10.1],[2.3,15.6],null,[3.8,17.1],[1.3,14.6],[3.8,17.1],null,[0,11.6],[0,9.6],[0,13.1],[0,12.1],[0,13.1],[0,12.1],[0,12.6],null,[0,10.6],[1.8,15.1],[0,10.6],[3.3,16.6],[0,10.6],[4.3,17.6],[2.3,15.6],[0,12.1],[1.8,15.1],[0,12.1],null,[0,9.6],null,null,[0,9.6],[0,11.6],[5.3,18.6],[9.3,22.6],[0,11.1],null,[0,11.1],null,[0,13.1],[2.3,15.6],[6.8,20.1],null,[12.8,26.1],[0,11.6],[1.8,15.1],[6.3,19.6],[9.8,23.1],[0,12.1],[0,12.6],[.8,14.1],null,[0,10.1],[2.5,15.8],[.3,13.6],[0,11.6],[0,10.6],[0,11.6],[6.3,19.6],[.8,14.1],[0,13.1],[0,12.3],[.8,14.1],[6.8,20.1],[0,11.1],[0,11.1],[.3,13.6],null,[6.3,19.6],null,[1.8,15.1],null,[0,11.1],[3.3,16.6],[.8,14.1],[2.3,15.6],[3.3,16.6],null,[.3,13.6],[0,13.1],null,[0,12.1],null,[0,12.1],[0,12.1],null,[0,13.1],[0,11.1],[0,12.6],null,[0,9.6],[5.8,19.1],[.5,13.8],[6.3,19.6],[3.8,17.1],[8.3,21.6],[1.8,15.1],[8.3,21.6],[0,13.1],[0,13.1],[.8,14.1],[0,10.1],[14.3,27.6],[4.3,17.6],[9.3,22.6],[4.3,17.6],null,null,[5.8,19.1],[0,13.1],[0,12.6],[0,12.6],[0,13.1],null,[0,12.1],null,null,[5.8,19.1],[2.3,15.6],[3.3,16.6],[0,9.6],[.3,13.6],[1.3,14.6],[0,10.6],[5.8,19.1],[.3,13.6],[6.3,19.6],[2.3,15.6],[4.8,18.1],[0,10.6],null,[0,13.1],[18.8,32],[4.8,18.1],[2.3,15.6],[0,11.1],[.3,13.6],[4.3,17.6],[28.3,41.5],[7.8,21.1],null,[0,10.6],[0,13.1],[3.3,16.6],[0,10.6],[2.8,16.1],null,[0,10.1],[3.3,16.6],[2.3,15.6],[1.3,14.6],null,[.8,14.1],[0,11.1],[3.3,16.6],null,[5.3,18.6],[0,10.6],[8.3,21.6],null,[3.3,16.6],[3.8,17.1],[9.3,22.6],[0,10.1],[5.8,19.1],[14.3,27.6],null,null,[0,9.6],[1.3,14.6],[0,13.1],[0,13.1],[0,10.6],[2.3,15.6],[8.3,21.6],[1.8,15.1],[5.3,18.6],[.8,14.1],[0,10.1],[0,12.6],[.3,13.6],[2.8,16.1],[.3,13.6],[13.3,26.6],[5.3,18.6],[0,10.6],[2.3,15.6],[0,11.6],null,[0,13.1],[0,10.6],[2.8,16.1],null,[0,12.6],[0,10.1],[5.3,18.6],[0,11.6],[0,10.6],[2.8,16.1],[1.3,14.6],null,[3.3,16.6],[1.3,14.6],[11.3,24.6],[5.8,19.1],null,[0,11.6],[11.8,25.1],null,[.8,14.1],[0,12.1],null,null,null,[0,11.1],null,[5.3,18.6],[0,12.6],[2.3,15.6],null,[.3,13.6],null,null,[0,13.1],[0,11.1],[1.3,14.6],[2.8,16.1],[0,13.1],[0,11.6],[0,10.1],[5.3,18.6],[2.3,15.6],[.8,14.1],[.8,14.1],[0,11.6],null,[.3,13.6],null,[7.8,21.1],null,null,[4.3,17.6],[3.8,17.1],[3.8,17.1],[5.3,18.6],[0,13.1],[11.8,25.1],[0,12.6],[1.3,14.6],[1.3,14.6],[0,10.1],[0,12.6],[.8,14.1],null,[1.3,14.6],[4.8,18.1],[4.3,17.6],[6.8,20.1],[0,12.1],[8.8,22.1],null,[0,12.1],[0,11.6],[7.3,20.6],[.3,13.6],[0,10.6],null,[.8,14.1],[0,12.1],[0,9.6],[0,11.1],[0,11.1],[0,13.1],[4.3,17.6],[0,11.6],null,[2.3,15.6],[0,11.6],[.8,14.1],[6.8,20.1],[26.3,39.5],[12.3,25.6],[4.8,18.1],[10.3,23.6],[0,11.1],[0,9.6],[2.8,16.1],[3.8,17.1],[.3,13.6],null,[6.8,20.1],[4.8,18.1],null,[2.8,16.1],[0,9.6],[16.3,29.6],[0,11.1],null,[5.3,18.6],[2.8,16.1],[9.3,22.6],[0,12.6],[8.3,21.6],[0,11.6],[8.3,21.6],null,null,[0,10.1],[0,12.8],null,[7.3,20.6],[.3,13.6],[1.3,14.6],[7.3,20.6],[0,12.6],[1.3,14.6],[2,15.3],null,[0,13.1],[.3,13.6],null,[4.3,17.6],[0,10.6],[0,11.6],[0,10.6],[.8,14.1],[1.3,14.6],[2.8,16.1],[0,11.6],[3.8,17.1],[5.8,19.1],[3.8,17.1],[1.8,15.1],[0,13.1],[8.3,21.6],[2.3,15.6],[0,13.1],[0,13.1],null,[1.3,14.6],null,[0,12.1],[0,10.1],[0,10.6],[0,11.6],null,[21.3,34.5],[5.3,18.6],[6.8,20.1],[3.8,17.1],[2.3,15.6],[4.3,17.6],[2.3,15.6],[5.8,19.1],[0,10.1],[12.8,26.1],null,[.3,13.6],[0,10.6],[2.8,16.1],[5.3,18.6],[0,11.6],[0,12.1],[0,10.6],[2.8,16.1],[0,9.6],[0,13.1],[.8,14.1],[.3,13.6],null,[.3,13.6],null,[6.3,19.6],null,null,null,[0,13.1],[0,11.6],[0,13.1],[8.3,21.6],[1.3,14.6],[0,9.6],[0,11.6],[0,9.6],[0,13.1],[.8,14.1],[1.8,15.1],[2.3,15.6],[11.3,24.6],[5.3,18.6],[2.3,15.6],[0,13.1],[4.3,17.6],null,[.3,13.6],[0,12.6],[3.8,17.1],[1.8,15.1],[0,9.6],null,[9.3,22.6],[0,13.1],[9.8,23.1],[7.3,20.6],[16.8,30.1],null,[1,14.3],[0,11.1],[0,12.1],null,[1.8,15.1],[0,9.6],[5.3,18.6],[8,21.3],[13.8,27.1],[0,10.1],[1.8,15.1],[5.8,19.1],[0,9.6],[.3,13.6],[1.8,15.1],[0,11.6],null,[0,12.6],[2.3,15.6],[8.8,22.1],[0,12.1],[0,13.1],[0,11.1],[2.3,15.6],null,[8.8,22.1],null,[8.5,21.8],[0,10.1],null,[10.8,24.1],[14.3,27.6],[7.3,20.6],[11.3,24.6],[8.8,22.1],[7.3,20.6],[0,9.6],[12.3,25.6],[10.3,23.6],null,[1.3,14.6],[.8,14.1],null,[0,10.1],[12.3,25.6],[0,10.1],[1.3,14.6],[0,11.1],[2.3,15.6],[0,11.1],[0,12.1],[0,12.1],[0,12.1],null,null,null,[0,9.6],[1.8,15.1],[1.3,14.6],[1.3,14.6],null,[1.3,14.6],[7.8,21.1],null,null,null,null,[4.8,18.1],[8.8,22.1],null,[6.3,19.6],[0,12.6],[.3,13.6],[1.3,14.6],null,[0,13.1],[0,12.1],[0,10.6],null,[0,10.6],[0,10.6],[3.8,17.1],[0,10.1],[8.3,21.6],[0,10.1],[0,13.1],[4.8,18.1],[0,10.1],[9.8,23.1],[4.8,18.1],[0,12.6],[0,11.6],null,[5.8,19.1],[4.3,17.6],[4.3,17.6],[0,13.1],[0,13.1],[0,12.6],[0,10.6],[0,11.1],[3.8,17.1],[1.8,15.1],[5.3,18.6],[10.3,23.6],[12.8,26.1],[2.8,16.1],[0,11.1],null,[0,12.6],[.8,14.1],null,null,[0,11.6],[0,12.6],[.8,14.1],[6.3,19.6],null,null,[1.3,14.6],[0,9.6],[0,12.6],[4.3,17.6],[3.3,16.6],null,[3.3,16.6],[5.3,18.6],[5.3,18.6],[2.8,16.1],[0,10.1],[0,12.1],[10.3,23.6],[0,11.6],[2.8,16.1],[0,10.1],[17.8,31.1],[0,10.3],[.8,14.1],null,[2.3,15.6],[0,13.1],[3.8,17.1],[0,13.1],[0,13.1],null,[0,12.1],[.3,13.6],[0,11.1],[0,10.6],[.3,13.6],[4.8,18.1],null,[0,13.1],[5.8,19.1],[8.3,21.6],[0,10.6],[0,11.1],[0,13.3],[4.3,17.6],[0,11.6],[3.3,16.6],[4.8,18.1],[0,12.1],[0,11.1],null,null,[5.8,19.1],[1,14.3],[8.8,22.1],[4.3,17.6],[0,13.1],null,[0,13.1],[0,10.1],[0,12.1],[0,12.6],null,[1.8,15.1],[3.8,17.1],[0,12.6],[5.3,18.6],[7.8,21.1],[6.3,19.6],[8.3,21.6],[3.8,17.1],[0,10.1],[3.3,16.6],[4.3,17.6],[5.8,19.1],[0,12.6],[0,13.1],[5.3,18.6],[4.8,18.1],[0,9.6],null,[8.3,21.6],[0,12.1],null,[1.3,14.6],[2.3,15.6],[0,10.1],[0,12.6],[0,10.1],[4.3,17.6],[3.3,16.6],[0,11.6],[0,13.1],[0,12.6],[2.8,16.1],[0,13.1],[5.8,19.1],[.8,14.1],[0,13.1],[8.8,22.1],[0,12.1],null,[1.8,15.1],null,null,[5.8,19.1],null,[.8,14.1],[3.3,16.6],[0,13.1],null,[3.8,17.1],[0,12.6],[0,11.6],[0,13.1],[0,12.1],[0,12.6],[1.3,14.6],[2.3,15.6],[2.8,16.1],null,[0,12.8],[0,11.1],[5.8,19.1],[2.3,15.6],[0,10.1],[0,10.6],[2.3,15.6],null,[0,10.6],[0,10.1],[11.8,25.1],[5.3,18.6],[0,10.1],null,[2.8,16.1],[3.3,16.6],[1.3,14.6],null,[4.8,18.1],[5.3,18.6],[3.5,16.8],[1.8,15.1],[1.3,14.6],[1.3,14.6],[0,12.1],[0,12.1],[10.3,23.6],[.3,13.6],[6.8,20.1],[0,12.6],[19.8,33],[7.3,20.6],[.8,14.1],null,[0,12.1],[.8,14.1],[1.8,15.1],[7.3,20.6],[2.5,15.8],[0,9.6],[0,11.1],[0,10.1],null,[0,10.1],[3.8,17.1],[0,13.1],[1.3,14.6],[1.3,14.6],[7.8,21.1],[2.3,15.6],[.8,14.1],[0,13.1],null,[0,12.1],[6.8,20.1],[3.3,16.6],[0,12.6],[0,11.1],[0,12.1],null,[6.8,20.1],[0,11.6],[.8,14.1],[3.8,17.1],[1.3,14.6],[0,13.1],null,[.3,13.6],[1.8,15.1],[4.3,17.6],[13.3,26.6],null,[.8,14.1],[.3,13.6],null,[.3,13.6],[0,9.6],[0,12.6],[4.8,18.1],null,[0,10.1],null,[3.3,16.6],null,[5.3,18.6],[0,10.6],null,[0,12.1],[0,11.6],[1.3,14.6],null,null,[8.3,21.6],[2.3,15.6],null,[8.3,21.6],null,[5.3,18.6],[0,12.1],[.8,14.1],[.8,14.1],[.3,13.6],[27.8,41],[.8,14.1],null,null,[5.8,19.1],[0,9.6],[0,9.6],[0,12.1],[0,12.1],[0,11.6],[0,10.1],[1.3,14.6],[7.3,20.6],[0,13.1],[4.8,18.1],null,[4.8,18.1],[1.3,14.6],[.3,13.6],[2.3,15.6],[9.8,23.1],[1.8,15.1],[.8,14.1],null,[0,9.6],null,[2.3,15.6],[0,11.6],[.8,14.1],null,[9.8,23.1],null,[.8,14.1],[11.3,24.6],[0,12.6],[10.8,24.1],[0,12.6],[5.8,19.1],[4.8,18.1],[0,12.6],[4.3,17.6],[0,11.6],[.8,14.1],[.3,13.6],null,null,[.3,13.6],[0,13.1],null,null,[0,12.6],null,null,[1.8,15.1],[2.8,16.1],[0,13.1],null,null,null,null,[2.5,15.8],[2.8,16.1],[2.8,16.1],null,null,[5.3,18.6],[6.8,20.1],null,[0,9.6],[0,10.6],[4.3,17.6],null,[0,10.1],[0,10.6],[16.8,30.1],[0,12.6],[3.8,17.1],[0,9.6],null,[0,13.1],null,[8.3,21.6],[0,9.6],[3.3,16.6],[13.3,26.6],null,[0,10.6],[0,10.1],[0,9.6],[0,10.6],[8.8,22.1],[0,10.1],[2.8,16.1],[0,12.1],[0,10.6],[8.3,21.6],[3.3,16.6],[0,11.6],[8.8,22.1],[0,13.1],[1.8,15.1],[0,11.1],[0,12.1],[7.8,21.1],[0,13.1],[3.3,16.6],[0,9.8],[.8,14.1],[0,10.1],[0,12.3],[3.3,16.6],[0,10.6],null,null,[0,12.6],[0,9.6],[1.3,14.6],[2.3,15.6],[0,11.6],null,[.8,14.1],[0,12.1],[2.8,16.1],[1.8,15.1],[2.8,16.1],[0,10.6],[9.8,23.1],[3.3,16.6],[.8,14.1],[3.8,17.1],null,[0,11.1],[3.8,17.1],[5.8,19.1],[7.3,20.6],[1.3,14.6],[0,12.1],[4.3,17.6],[0,10.6],[4.3,17.6],[5.8,19.1],[0,13.1],[.8,14.1],[2.3,15.6],[5.3,18.6],[.3,13.6],null,null,null,null,[0,13.1],[9.8,23.1],null,[0,12.1],[0,9.6],[0,11.1],[2.3,15.6],[.3,13.6],[0,11.1],[7,20.3],[11.8,25.1],[2.3,15.6],[12.3,25.6],[8.8,22.1],[0,10.1],[1.8,15.1],[0,9.6],[2.8,16.1],[6.8,20.1],[3.3,16.6],[.3,13.6],[1.3,14.6],[0,9.6],null,[5.3,18.6],[3.3,16.6],[6.3,19.6],[0,10.1],[6,19.3],[0,11.1],[2.8,16.1],[7.3,20.6],null,[3.3,16.6],[0,13.1],[0,11.1],[0,9.6],[7.3,20.6],[1.8,15.1],[3.3,16.6],[3.3,16.6],[5.8,19.1],null,[.8,14.1],[0,12.1],[0,13.1],[.8,14.1],[1.3,14.6],null,[3.8,17.1],[0,12.1],[8.3,21.6],[0,10.6],[7.3,20.6],[5.8,19.1],null,[7.3,20.6],[0,11.1],[7.3,20.6],[0,10.6],[6.8,20.1],[2.8,16.1],[4.3,17.6],[3.8,17.1],[0,9.6],[3.3,16.6],[0,12.6],[9.8,23.1],null,[0,10.1],[.3,13.6],[.8,14.1],null,[0,13.1],[.8,14.1],null,[2.3,15.6],null,[3.8,17.1],[0,12.6],[0,9.6],[8.8,22.1],[7.3,20.6],null,[2.3,15.6],[2.3,15.6],[.8,14.1],[0,12.1],[1.3,14.6],[7.8,21.1],[7.3,20.6],[0,11.6],null,[0,11.6],[0,13.1],[0,11.6],null,[5.8,19.1],[0,10.6],[4.8,18.1],[0,10.6],[4.8,18.1],[2.3,15.6],[4.3,17.6],[7.3,20.6],[.3,13.6],null,[3.8,17.1],[7.8,21.1],null,[0,13.1],[10.8,24.1],[3.3,16.6],[6.8,20.1],[2.8,16.1],[.3,13.6],[0,13.1],[0,12.6],[.3,13.6],[1.3,14.6],[1.3,14.6],[0,9.6],null,[15.8,29.1],[0,13.1],[1.3,14.6],[3.3,16.6],[0,10.1],[1.8,15.1],[4.8,18.1],null,null,[5.3,18.6],[1.8,15.1],[0,10.1],[0,11.6],[6.3,19.6],[.3,13.6],null,[5.3,18.6],[0,12.6],[.8,14.1],[9.3,22.6],null,[.8,14.1],null,[1.8,15.1],[.3,13.6],[0,9.6],[0,11.1],[8.8,22.1],[0,10.1],[.3,13.6],[0,12.6],[5.3,18.6],[0,11.1],null,[.8,14.1],[0,13.1],[0,10.1],null,[4.8,18.1],[0,12.1],[.3,13.6],[0,10.1],[1.8,15.1],[5.8,19.1],[0,10.6],[1.8,15.1],[2.3,15.6],[16.3,29.6],null,[0,11.6],[11.3,24.6],[8.8,22.1],[4.3,17.6],[13.3,26.6],[0,11.1],[0,10.1],[2.8,16.1],[6.3,19.6],null,null,[17.8,31.1],null,[0,10.1],[0,10.1],[0,9.6],null,[1.3,14.6],[0,13.1],[9.3,22.6],[0,12.6],[7.3,20.6],null,[6.3,19.6],[0,10.1],null,[2.8,16.1],[0,10.1],[1.3,14.6],[4.8,18.1],null,[0,9.6],[.8,14.1],[0,11.1],null,[0,9.6],[0,10.6],[0,10.6],[0,9.6],null,[0,12.1],[0,13.1],[0,12.6],[20.3,33.5],[0,11.6],null,null,[7.3,20.6],[3.3,16.6],null,[3.8,17.1],[3.8,17.1],[4.8,18.1],[4.8,18.1],null,[0,12.6],[0,12.1],[1.3,14.6],[3,16.3],[1.3,14.6],[7.3,20.6],[0,12.1],[.3,13.6],null,[3.3,16.6],[2.8,16.1],[2.3,15.6],null,[0,11.1],[0,11.6],null,[0,12.6],[0,11.1],[2.8,16.1],[0,12.6],[4.8,18.1],[9.8,23.1],[0,12.1],[1.3,14.6],[5.3,18.6],[2.5,15.8],[0,11.1],[4.3,17.6],[0,11.1],[1.8,15.1],[0,13.1],[0,11.6],null,[7.3,20.6],[8.8,22.1],null,[0,9.6],null,[.8,14.1],[0,12.6],null,[0,9.6],[0,9.6],[0,12.1],[0,9.6],[0,12.6],[0,12.1],null,[1.3,14.6],[5.3,18.6],[10.3,23.6],[0,11.1],[2.8,16.1],[3.3,16.6],null,[0,9.6],[.8,14.1],null,[0,11.6],[13.8,27.1],[0,12.1],[.8,14.1],[3.8,17.1],[1.3,14.6],[0,10.6],[5.3,18.6],[0,12.1],null,[1.8,15.1],[0,11.6],[1.3,14.6],[2.3,15.6],null,[2.3,15.6],[1.8,15.1],[5.8,19.1],[0,13.1],[4.3,17.6],[.8,14.1],[0,13.1],null,[0,11.1],[0,12.1],[24.8,38],[0,12.6],[2.3,15.6],[0,11.1],[1.8,15.1],null,[4.3,17.6],[2.3,15.6],[0,11.1],[0,10.6],[0,11.1],[9.8,23.1],[0,13.1],null,null,[2.8,16.1],[.8,14.1],[.8,14.1],[4.8,18.1],null,[6.3,19.6],[2.3,15.6],null,null,null,[0,10.6],[8.3,21.6],[4.8,18.1],[4.3,17.6],[7.3,20.6],[20.3,33.5],null,[0,13.1],[0,11.6],[17.3,30.6],[0,12.1],[2.3,15.6],[5.8,19.1],[1.3,14.6],[3.8,17.1],[0,13.1],[4.8,18.1],[4.3,17.6],[1.8,15.1],[5.3,18.6],null,[4.3,17.6],[10.8,24.1],[0,12.1],null,[0,11.1],[2.3,15.6],null,[0,9.6],[12.8,26.1],[2.3,15.6],[0,10.1],null,[3.8,17.1],[0,9.6],[2.3,15.6],[1.3,14.6],[0,9.6],[6.8,20.1],null,[0,13.1],[0,10.1],[7.3,20.6],[4.3,17.6],[1.3,14.6],[0,11.1],null,[4.8,18.1],[0,10.1],[8.3,21.6],[2.3,15.6],[1.8,15.1],[3.8,17.1],[.3,13.6],null,[0,10.1],[4.8,18.1],[.3,13.6],[4.3,17.6],null,[0,13.1],[0,12.1],[0,12.6],[2.8,16.1],[0,11.6],[0,13.1],[7.3,20.6],[5.3,18.6],[5,18.3],[0,11.1],[0,13.1],null,[1.8,15.1],null,[0,11.1],[.3,13.6],[5.8,19.1],[0,13.1],[0,11.1],[1.3,14.6],null,[.8,14.1],[0,11.6],[5.3,18.6],[2.3,15.6],[1.3,14.6],[0,11.1],null,null,[6.3,19.6],[19.8,33],[2.8,16.1],[2.3,15.6],[0,12.1],[.8,14.1],[0,12.1],[0,11.6],[15.3,28.6],[0,12.6],[0,9.6],[5.3,18.6],[0,9.6],[0,11.1],[10.3,23.6],[5.8,19.1],[.3,13.6],[0,9.6],[6.3,19.6],null,[0,10.6],null,[0,10.6],[4.8,18.1],[8.3,21.6],null,[0,13.1],[0,13.1],[0,10.8],[3.3,16.6],[8.3,21.6],[10.3,23.6],[.8,14.1],null,[6.3,19.6],[0,11.1],[0,13.1],[8.3,21.6],null,[3.8,17.1],[1.8,15.1],[2.3,15.6],[4.8,18.1],[2.3,15.6],[0,13.1],[3.3,16.6],[12.3,25.6],[7.3,20.6],[0,11.1],[7.8,21.1],null,null,[4.8,18.1],[.8,14.1],[0,12.1],[3,16.3],[0,10.1],[0,11.1],[1.3,14.6],[3.3,16.6],[.3,13.6],[1.3,14.6],null,[6.8,20.1],[0,10.1],[7.8,21.1],[0,10.6],[3.8,17.1],[1.3,14.6],[0,12.6],[0,13.1],[10.8,24.1],[1.3,14.6],[6.3,19.6],[0,11.1],[6.3,19.6],[2.3,15.6],[0,12.3],[8.3,21.6],[6.8,20.1],[0,10.6],null,[2.3,15.6],[3.8,17.1],null,[0,9.6],[0,11.1],[0,10.1],[2.3,15.6],[.3,13.6],[7.8,21.1],[.5,13.8],[4.8,18.1],null,[3.3,16.6],[2.8,16.1],[.3,13.6],[5.8,19.1],[0,12.1],[0,11.6],[0,13.1],[0,10.1],[0,12.1],[0,11.6],[10.3,23.6],[2.3,15.6],null,[0,10.6],[0,11.1],[0,10.1],[4.8,18.1],[1.8,15.1],[1.3,14.6],[0,11.1],[3.3,16.6],[2.3,15.6],[5.8,19.1],[2.3,15.6],[0,10.1],null,[0,11.1],null,[2.8,16.1],[0,12.1],[0,11.1],[1,14.3],[.8,14.1],[0,10.6],[0,11.1],[0,12.1],[0,13.1],null,[2.8,16.1],[0,11.1],[1.8,15.1],[0,11.1],[5.3,18.6],[0,11.6],[0,10.6],[.8,14.1],null,[3.8,17.1],[2.3,15.6],null,[0,12.6],[5.3,18.6],[2.3,15.6],[0,13.1],[3.8,17.1],[6.8,20.1],[0,10.6],[0,10.1],[4.3,17.6],[.3,13.6],[.3,13.6],[0,9.6],[.8,14.1],null,[3.3,16.6],[0,10.6],[6.8,20.1],[4.3,17.6],[6.3,19.6],[0,10.8],[10.3,23.6],[0,12.6],[8.8,22.1],[0,9.6],[9.3,22.6],[4.8,18.1],null,[0,13.1],[0,13.1],[0,12.6],null,[0,11.1],null,[9.8,23.1],[0,10.6],[0,11.6],[0,13.1],[1.8,15.1],[3.3,16.6],[8.8,22.1],[3.3,16.6],[4.8,18.1],[0,10.1],null,[8.8,22.1],[3.3,16.6],null,[1.8,15.1],[0,11.6],[0,11.1],[.8,14.1],[6.8,20.1],[6.8,20.1],[3.3,16.6],[0,12.1],[1.8,15.1],[2.8,16.1],[4.8,18.1],[0,11.1],[0,12.8],[6.8,20.1],[3.8,17.1],[1.8,15.1],[20.3,33.5],[0,13.1],null,[.3,13.6],[3.3,16.6],[.8,14.1],[4.3,17.6],[27.8,41],[1.8,15.1],null,[4.8,18.1],[.3,13.6],[0,10.6],[11.3,24.6],[6.3,19.6],[0,12.1],null,[0,11.1],[0,13.1],[3.8,17.1],[1.8,15.1],[0,10.6],[0,12.1],null,[6.8,20.1],[6.8,20.1],[0,13.1],null,null,null,[2.8,16.1],[0,11.6],[.8,14.1],[4.3,17.6],null,[2.8,16.1],null,[2.8,16.1],[10.3,23.6],[3.3,16.6],[0,11.6],[2.8,16.1],[9.8,23.1],[0,12.1],[0,9.8],[10.8,24.1],[9.8,23.1],null,null,[3.3,16.6],[0,12.6],[0,12.1],null,[0,13.1],[0,13.1],[18.3,31.6],[5.8,19.1],[0,13.1],[13.3,26.6],[7.8,21.1],[1.3,14.6],[.8,14.1],[6.3,19.6],[.3,13.6],null]};var Ee=i=>document.getElementById(i),Xn=Ee("viewport"),qr=2,w2=()=>{},So=()=>{},C2=document.querySelectorAll("nav button");function R2(i){qr=i,C2.forEach((t,e)=>t.setAttribute("aria-pressed",e===i)),Ee("delta").textContent=["4.5","7.7","+3.2"][i],Ee("what").textContent=["Modelled height","Proposed height","Illustrative addition"][i],Ee("bars").innerHTML=Array.from({length:24},(t,e)=>'<b style="background:'+(e<14?"#83d8c1":i?"#ffb96e":"#475e5f")+'"></b>').join(""),Ee("tag").textContent=["4.5 m","7.7 m","+3.2 m"][i],w2()}C2.forEach((i,t)=>i.onclick=()=>R2(t));Ee("flag").onclick=()=>{let i=Ee("flag").getAttribute("aria-pressed")!=="true";Ee("flag").setAttribute("aria-pressed",i),Ee("flag").innerHTML=i?"Flagged for review <span>\u2713</span>":"Flag for review <span>\uFF0B</span>",Ee("status").textContent=i?"Local session \xB7 Click to undo":"Demo only \xB7 No report sent"};Ee("reset").onclick=()=>So();var A2=835,Oi=()=>(A2=Math.imul(A2,1664525)+1013904223>>>0)/4294967296;function j5(){let i=new oi,t=new Re(36,1,.2,700),e=new Vr({antialias:!0,alpha:!0});e.setPixelRatio(Math.min(1.6,window.devicePixelRatio)),Xn.append(e.domElement);let n=new Xr(t,e.domElement);n.enableDamping=!0,n.enablePan=!1,n.minDistance=36,n.maxDistance=158,n.minPolarAngle=.18,n.maxPolarAngle=1.37,So=()=>{t.position.set(-38,53,65),n.target.set(0,4.5,0),n.update()},So();let s=Mo.b[1427],r=-1040.6,a=-364.3,o=new d1,l=new d1;i.add(o,l);let c={value:0},u={value:1},f=new De({uniforms:{uTime:c,uMode:u},vertexColors:!0,transparent:!0,depthWrite:!1,blending:Ei,vertexShader:`
 uniform float uTime;uniform float uMode;varying vec3 v;varying float alpha;
 void main(){
 vec4 eye=modelViewMatrix*vec4(position,1.);
 float beam=exp(-abs(position.x+position.z*.35-(mod(uTime*13.,104.)-52.))*.95);
 float gain=mix(1.,.56,uMode);
 v=color*gain+vec3(.36,.88,.82)*beam;
 if(color.r>color.g*1.2)v=color*1.65;
 alpha=1.-smoothstep(21.,75.,length(position.xz));
 gl_PointSize=clamp(210./-eye.z,1.1,5.);
 gl_Position=projectionMatrix*eye;}`,fragmentShader:`varying vec3 v;varying float alpha;
 void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(v,(1.-smoothstep(.15,.5,d))*alpha);
 #include <colorspace_fragment>
 }`});function h(d,M,b){let T=[],R=[],E=[],I=[];function x(w,O,H,X){E.push(...w,...O,...H);let D=new N(...w),B=new N(...O).sub(D),V=new N(...H).sub(D),K=B.clone().cross(V).length()*.5;for(let Q=0;Q<K*(b?40:10);Q++){let it=Oi(),pt=Oi();it+pt>1&&(it=1-it,pt=1-pt);let vt=D.clone().addScaledVector(B,it).addScaledVector(V,pt);T.push(vt.x,vt.y+.035,vt.z);let Ht=.23+Oi()*.7;R.push(...X.map(Yt=>Yt*Ht))}}for(let[w,O,H,X]of M){let D=O.map(([B,V])=>[B,w,V]);for(let[B,V,K]of xi.triangulateShape(O.map(Q=>new It(...Q)),[]))x(D[B],D[V],D[K],b?[1,.21,.015]:X?[.45,.9,.79]:[.13,.35,.36]);D.forEach((B,V)=>{let K=D[(V+1)%D.length],Q=[K[0],H,K[2]],it=[B[0],H,B[2]],pt=b?[1,.12,.01]:[.06,.18,.18];I.push(...B,...K,...B,...it),x(B,K,Q,pt),x(B,Q,it,pt)})}if(!b)for(let w=0;w<33e3;w++)T.push(Oi()*130-65,0,Oi()*130-65),R.push(.034,.11,.1);function A(w){let O=new Fe;return O.setAttribute("position",new be(w,3)),O}let U=A(T);U.setAttribute("color",new be(R,3)),d.add(new Oe(A(E),new cn({color:b?7219986:598051,side:je,polygonOffset:!0,polygonOffsetFactor:2,polygonOffsetUnits:2})),new di(U,f),new ui(A(I),new Nn({color:b?16764791:9496540,opacity:b?.95:.28,transparent:!0})))}let m=[];Mo.b.forEach(([d,...M],b)=>{if(Math.hypot(M[0]-r,M[1]-a)>76)return;let T=[];for(let R=0;R<M.length;R+=2)T.push([M[R]-r,a-M[R+1]]);m.push([d,T,0,b===1427])}),h(o,m,!1),h(l,[[7.7,[[-6,-4],[6,-4],[6,4],[-6,4]],4.5,!0]],!0),w2=()=>{u.value=qr===2?1:0,l.visible=qr!==0};let _=!matchMedia("(prefers-reduced-motion:reduce)").matches;function y(){let d=Xn.clientWidth,M=Xn.clientHeight;t.aspect=d/M,t.setViewOffset(d,M,d>900?d*.08:0,0,d,M),e.setSize(d,M)}new ResizeObserver(y).observe(Xn),y();function p(d){n.update(),c.value=_?d/1e3:0,e.render(i,t);let M=new N(0,qr?7.7:4.5,0).project(t);Ee("tag").style.left=(M.x+1)*Xn.clientWidth/2+"px",Ee("tag").style.top=(1-M.y)*Xn.clientHeight/2-48+"px",requestAnimationFrame(p)}p(0)}try{j5()}catch(i){console.warn(i),Ee("fallback").hidden=!1,Ee("tag").hidden=!0,Ee("hint").textContent="Static reference \xB7 3D unavailable",Ee("reset").hidden=!0}R2(2);})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/

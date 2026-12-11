// Serialize the existing vector artwork, excluding all interactive controls.
export async function exportReverse(root:HTMLElement):Promise<string>{
 const art=root.querySelector<SVGSVGElement>('.xp-reverse-art');
 const seal=root.querySelector<SVGSVGElement>('.xp-seal-svg');
 if(!art||!seal)throw new Error('Reverse artwork unavailable');
 const copy=art.cloneNode(true) as SVGSVGElement;
 copy.setAttribute('xmlns','http://www.w3.org/2000/svg');copy.setAttribute('width','1580');copy.setAttribute('height','1000');
 const inner=seal.cloneNode(true) as SVGSVGElement;
 inner.setAttribute('x','521.4');inner.setAttribute('y','216.4');inner.setAttribute('width','537.2');inner.setAttribute('height','537.2');
 inner.querySelectorAll('[tabindex]').forEach(e=>e.removeAttribute('tabindex'));
 inner.querySelectorAll('.xp-seal-snap').forEach(e=>e.removeAttribute('style'));
 inner.querySelector('.xp-seal-star')?.setAttribute('fill','#f1dfb2');
 copy.appendChild(inner);
 const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'}));
 try{const img=new Image();await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=()=>reject(new Error('Reverse image could not be rendered'));img.src=url;});const canvas=document.createElement('canvas');canvas.width=1580;canvas.height=1000;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas unavailable');ctx.drawImage(img,0,0);return canvas.toDataURL('image/png').split(',')[1];}finally{URL.revokeObjectURL(url);}
}

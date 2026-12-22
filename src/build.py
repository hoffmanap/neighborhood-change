import json
d='/home/claude/v2/'
css=open(d+'style.css').read();body=open(d+'body.html').read()
js=open(d+'charts.js').read()+'\n'+open(d+'app.js').read()
js=js.replace('__EP45__',open('/home/claude/ep45.json').read())
mp=open('/home/claude/site/index.html').read().replace('</script','<\\/script')
body=body.replace('__MAP__',mp)
html=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#f7f4ec"><title>The life of a neighborhood, and what the rules do to it</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,500&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>{css}</style></head><body>{body}<script>{js}</script></body></html>'''
open('/home/claude/neighborhood-change/index.html','w').write(html);print(len(html))

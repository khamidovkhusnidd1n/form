import os
from django.conf import settings
from django.http import HttpResponse, Http404
from django.views.static import serve


def react_app_view(request):
    dist_index = os.path.join(settings.BASE_DIR, '..', 'dist', 'index.html')
    root_index = os.path.join(settings.BASE_DIR, '..', 'index.html')

    # Prefer dist/index.html whenever it exists so git pull updates take effect immediately
    for candidate in (dist_index, root_index):
        if os.path.isfile(candidate):
            try:
                with open(candidate, encoding='utf-8') as f:
                    content = f.read()
                    if '/src/main.tsx' not in content:
                        return HttpResponse(content)
            except OSError:
                continue

    return HttpResponse(
        'React build not found. Please run npm run build first.',
        status=501,
    )


def serve_frontend_asset(request, path):
    dist_assets = os.path.join(settings.BASE_DIR, '..', 'dist', 'assets')
    root_assets = os.path.join(settings.BASE_DIR, '..', 'assets')

    if os.path.isfile(os.path.join(dist_assets, path)):
        return serve(request, path, document_root=dist_assets)
    if os.path.isfile(os.path.join(root_assets, path)):
        return serve(request, path, document_root=root_assets)
    raise Http404('Asset not found')

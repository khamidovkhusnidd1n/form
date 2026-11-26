import os
from django.conf import settings
from django.http import HttpResponse, Http404
from django.views.static import serve


def react_app_view(request):
    root_index = os.path.join(settings.BASE_DIR, '..', 'index.html')
    dist_index = os.path.join(settings.BASE_DIR, '..', 'dist', 'index.html')

    candidates = [
        p for p in (root_index, dist_index)
        if os.path.isfile(p)
    ]
    # Sort by modification time descending so the newest deployed index.html is always used
    candidates.sort(key=lambda p: os.path.getmtime(p), reverse=True)

    for candidate in candidates:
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
    root_assets = os.path.join(settings.BASE_DIR, '..', 'assets')
    dist_assets = os.path.join(settings.BASE_DIR, '..', 'dist', 'assets')

    if os.path.isfile(os.path.join(root_assets, path)):
        return serve(request, path, document_root=root_assets)
    if os.path.isfile(os.path.join(dist_assets, path)):
        return serve(request, path, document_root=dist_assets)
    raise Http404('Asset not found')

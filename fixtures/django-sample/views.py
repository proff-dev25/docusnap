from rest_framework.decorators import api_view
from rest_framework.response import Response


def health(request):
    return Response({'ok': True})


@api_view(['GET', 'POST'])
def user_list(request):
    return Response([])


@api_view(['GET', 'PUT', 'DELETE'])
def user_detail(request, pk):
    return Response({'id': pk})


def order_by_code(request, code):
    return Response({'code': code})

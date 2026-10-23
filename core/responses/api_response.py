
from rest_framework.response import Response
from rest_framework import status


def success_response(
    data=None,
    message="Request successful.",
    status_code=status.HTTP_200_OK,
):
    """
    Return a standardized successful API response.
    """

    return Response(
        {
            "success": True,
            "message": message,
            "data": data,
        },
        status=status_code,
    )


def error_response(
    message="Request failed.",
    errors=None,
    status_code=status.HTTP_400_BAD_REQUEST,
):
    """
    Return a standardized error API response.
    """

    return Response(
        {
            "success": False,
            "message": message,
            "errors": errors,
        },
        status=status_code,
    )

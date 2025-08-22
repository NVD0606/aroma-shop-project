$(document).ready(() => {
    $(".add-to-cart").on("click", addToCart);
})

function addToCart() {
    let id = $(this).data("id");
    // console.log(id)
    // console.log($('#sst').val())
    let quantity = $('#sst').val() || 1;
    // console.log(quantity)

    $.ajax({
        url: "/cart",
        type: "POST",
        data: { id, quantity },
        success: (result) => {
            $('#cart-badge').html(result.totalQuantity);
            // console.log(result)
            // console.log(result.totalQuantity)
        }
    })
}

function updateCart(id, quantity) {
    if (quantity == 0) {
        removeCartitem(id);
    } else {
        updateCartItem(id, quantity);
    }
}

function removeCartitem(id) {
    $.ajax({
        url: "/cart",
        type: "DELETE",
        data: { id },
        success: (result) => {
            $('#cart-badge').html(result.totalQuantity);
            $('#totalPrice').html("$" + result.totalPrice);
            if (result.totalQuantity > 0) {
                $(`#item${id}`).remove();
            } else {
                $('#cart-body').html("<div class='alert alert-info text-center'>Your cart is empty now!</div>");

            }
        }
    })
}
function updateCartItem(id, quantity) {
    $.ajax({
        url: "/cart",
        type: "PUT",
        data: { id, quantity },
        success: (result) => {
            $('#cart-badge').html(result.totalQuantity);
            $('#totalPrice').html("$" + result.totalPrice);
            $(`#price${id}`).html("$" + result.item.price);
        }
    })
}

function clearCart() {
    if (confirm('Do you really want to remove all item?')) {
        $.ajax({
            url: "/cart/all",
            type: "DELETE",
            success: () => {
                $('#cart-badge').html('0');
                $('#cart-body').html("<div class='alert alert-info text-center'>Your cart is empty now!</div>");
            }
        })
    }
}

function checkPassword() {
    const password = document.getElementById('password');
    const confirmPassword = document.getElementById('confirmPassword');
    if (password.value != confirmPassword.value) {
        confirmPassword.setCustomValidity('Confirm password does not match!')
    } else {
        confirmPassword.setCustomValidity('');
    }
}
// Get selected value from radio buttons
function getSelectedValue(name) {
    const elements = document.getElementsByName(name);
    for (let el of elements) {
        if (el.checked) return parseInt(el.value);
    }
    return -1;
}

// Estimate price button clicked
function onClickedEstimatePrice() {
    const sqftInput = document.getElementById("uiSqft").value.trim();
    const sqft = parseFloat(sqftInput);
    const bhk = getSelectedValue("uiBHK");
    const bathrooms = getSelectedValue("uiBathrooms");
    const location = document.getElementById("uiLocations").value;
    const estPrice = document.getElementById("uiEstimatedPrice");
    const btn = document.querySelector(".submit");

    // Validation
    if (isNaN(sqft) || sqft <= 0) {
        estPrice.innerHTML = "Enter a valid area!";
        return;
    }
    if (bhk === -1 || bathrooms === -1 || location === "Choose Location") {
        estPrice.innerHTML = "Please fill all fields!";
        return;
    }

    estPrice.innerHTML = "Calculating...";
    btn.disabled = true;

    const url = "http://127.0.0.1:5000/predict_home_price";  // Flask server URL

    $.post(url, {
        total_sqft: sqft,
        bhk: bhk,
        bath: bathrooms,
        location: location
    }, function(data, status) {
        if (data.error) {
            estPrice.innerHTML = data.error;
        } else {
            estPrice.innerHTML = `<h2>${parseFloat(data.estimated_price).toFixed(2)} Lakh</h2>`;
        }
    }).fail(function() {
        estPrice.innerHTML = "Error calculating price";
    }).always(function() {
        btn.disabled = false;
    });
}

// Load locations on page load
function onPageLoad() {
    const url = "http://127.0.0.1:5000/get_location_names";  // Flask server URL

    $.get(url, function(data, status) {
        if (data && data.locations) {
            const uiLocations = $('#uiLocations');
            uiLocations.empty();
            uiLocations.append(new Option("Choose Location", "", true, true));

            data.locations.forEach(location => {
                uiLocations.append(new Option(location));
            });
        }
    }).fail(function() {
        console.log("Error fetching locations");
    });
}

// Initialize
window.onload = onPageLoad;

// Add a job or volunteering: switch labels, hide the end date, go back on save
(function () {
  var titleLabel = document.getElementById('title-label')
  var orgLabel = document.getElementById('org-label')
  var still = document.getElementById('still')
  var endGroup = document.getElementById('end-group')
  var form = document.getElementById('job-form')

  function updateLabels () {
    var vol = document.getElementById('kind-2').checked
    titleLabel.textContent = vol ? 'Role' : 'Job title'
    orgLabel.textContent = vol ? 'Organisation' : 'Employer'
  }

  function updateEnd () {
    endGroup.hidden = still.checked
  }

  document.querySelectorAll('input[name="kind"]').forEach(function (radio) {
    radio.addEventListener('change', updateLabels)
  })
  still.addEventListener('change', updateEnd)

  // Prototype only: nothing is stored, so saving just returns to the list
  form.addEventListener('submit', function (event) {
    event.preventDefault()
    window.location.href = 'work.html'
  })

  updateLabels()
  updateEnd()
})()

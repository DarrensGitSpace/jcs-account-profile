// Skills: search a set list, add from suggestions, remove
(function () {
  var SKILLS = [
    'Customer service', 'Customer care', 'Customer complaints', 'Cash handling',
    'Stock control', 'Stock taking', 'Forklift driving', 'Manual handling',
    'Team working', 'Team leading', 'Order picking', 'Using a handheld scanner',
    'Food hygiene', 'First aid', 'Health and safety', 'Warehouse operations',
    'Packing', 'Retail sales', 'Cleaning', 'Driving'
  ]
  var SUGGESTED = ['Stock control', 'Manual handling', 'Team working', 'Using a handheld scanner']
  var added = ['Order picking', 'Cash handling']

  var listEl = document.getElementById('skill-list')
  var noneEl = document.getElementById('none-added')
  var sugSection = document.getElementById('suggestions')
  var sugList = document.getElementById('suggestion-list')
  var status = document.getElementById('skills-status')
  var NOT_LISTED = /^Not listed\? Add (.+) as it is$/

  function has (name) {
    return added.some(function (a) { return a.toLowerCase() === name.toLowerCase() })
  }

  function announce (text) {
    status.textContent = ''
    window.setTimeout(function () { status.textContent = text }, 50)
  }

  function add (name) {
    name = name.trim()
    if (!name || has(name)) return
    added.push(name)
    render()
    announce(name + ' added')
  }

  function remove (name) {
    added = added.filter(function (a) { return a !== name })
    render()
    announce(name + ' removed')
  }

  function render () {
    listEl.innerHTML = ''
    added.forEach(function (name) {
      var row = document.createElement('div')
      row.className = 'app-row'
      var label = document.createElement('p')
      label.className = 'govuk-body govuk-!-font-weight-bold app-row__name'
      label.style.flex = '1'
      label.textContent = name
      var button = document.createElement('button')
      button.type = 'button'
      button.className = 'app-link-button govuk-body-s govuk-!-margin-bottom-0'
      button.textContent = 'Remove'
      var hidden = document.createElement('span')
      hidden.className = 'govuk-visually-hidden'
      hidden.textContent = ' ' + name
      button.appendChild(hidden)
      button.addEventListener('click', function () { remove(name) })
      row.appendChild(label)
      row.appendChild(button)
      listEl.appendChild(row)
    })
    listEl.hidden = added.length === 0
    noneEl.hidden = added.length > 0

    sugList.innerHTML = ''
    var left = SUGGESTED.filter(function (name) { return !has(name) })
    left.forEach(function (name) {
      var li = document.createElement('li')
      var button = document.createElement('button')
      button.type = 'button'
      button.className = 'app-sug'
      button.innerHTML = '<span aria-hidden="true">+</span><span class="govuk-visually-hidden">Add </span>'
      button.appendChild(document.createTextNode(name))
      button.addEventListener('click', function () { add(name) })
      li.appendChild(button)
      sugList.appendChild(li)
    })
    sugSection.hidden = left.length === 0
  }

  window.accessibleAutocomplete({
    element: document.getElementById('add-skill-container'),
    id: 'add-skill',
    minLength: 2,
    confirmOnBlur: false,
    source: function (query, populate) {
      var q = query.trim().toLowerCase()
      var matches = SKILLS.filter(function (name) {
        return name.toLowerCase().indexOf(q) !== -1 && !has(name)
      }).slice(0, 5)
      var exact = SKILLS.some(function (name) { return name.toLowerCase() === q })
      if (!exact && q) matches.push('Not listed? Add ' + query.trim() + ' as it is')
      populate(matches)
    },
    onConfirm: function (value) {
      if (!value) return
      var typed = value.match(NOT_LISTED)
      add(typed ? typed[1] : value)
      window.setTimeout(function () {
        var input = document.getElementById('add-skill')
        if (input) input.value = ''
      }, 0)
    }
  })

  var input = document.getElementById('add-skill')
  if (input) input.setAttribute('aria-describedby', 'add-skill-hint')

  render()
})()

fetch("https://al-ikhlas.reyzar.my.id/api/theme")
  .then(res => res.json())
  .then(data => {
    data.forEach(t => {
      document.documentElement.style
        .setProperty(t.variable_name, t.value);
    });
  });

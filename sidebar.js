// ---------------------------------------------------------------------------
// sidebar.js — the ONE side panel for every page in the tracker.
// Each page has an empty host right where the panel goes:
//     <div class="seq-sidebar pts-host" data-pt-sidebar></div>
//     <script src="sidebar.js"></script>
// and this file fills it in immediately (before the page's own code runs), so
// the panel is identical everywhere and a change here applies to every page.
// Element ids stay the same as before (navTasks, navLinkedinSeq, themeDarkBtn,
// signOutItem, …) so the badges, the light/dark switch and page code keep working.
// ---------------------------------------------------------------------------
(function(){
  var LOGO = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQAAAAEACAYAAABccqhmAAAQAElEQVR4AeydCXwUVbbGz60OIRAQXFBQgcDgE5HJAiQdZVRcQUkCbrjvIwo/nzoOjru4b08f6rjBuI7yHH2OSgKIwgzLOGgSAp0EEBRBARUEIcqSENJ9595OGpsknVRXV3XVrfpCX7qr6i7n/M89X9fSXa2Rwn/HZZUckZc584S87JlX+LOKH8jLKnnLn10y359VUpGXVbxKPG/Myy7eLtZxlBIwyI6PgZw7eVklG/Ia51KFmEPz88Qcy80qvl/OOTn3cnJmHK5wCpFSApCf/VFGXlbxdf6s4r/L4IQYbWQaX8SIv06M3cMYXSKCMYIYDWGMHS2ej2DEuot1eIBA3ASYmDuM0ZGscS4NER2MYGKOaYzdK+ecnHupXPtOzkUxJ9/zZ80cL+eoqKfMw9ECMGjQ/C55WSVni/KiKF9zaljHGHuJGDtHBkcZyjDU1QTCc5Gxc4nxqXKOCkFYk5dd8oIoY+UcdrLzjhSAvMzifv6skge7pu5czhi9L8r1ovR3MkjYBgIRAkIQfsOIJojyQdfUHcvEnsE9uYM/7B3Z7pRnaYdjBGD40TO6ClDj/VnFnzKNrSVGdwsD+4qCBwgoTIANEHsGDzCf71t/Vsk/5bmDzMyP053ikO0CMGDA7I652cUT96axSgFqKjE23ClwYAcImEWAMZL/TpbnDtJYfZU4pL0+I2N+mln9G+3HNgHwD5h9gD+z5I6D0xu+1Yg9zxjrZ9QJtAMBlQgwRv1FefGwbju+ycsqvm3o0Lnd7LJfS/7AXJO7+rxLw1rS6BFi7LDk24ARQcABBMTcZ4w95gvWfp2bXXItEU9aPka8T+qAw7Jm5IjkL5e7+mJ/6OCIEXgGAS8TkLkgEnGazA2ZI8lkIca1fri8ge8fLC6JvKARW0LiGr31I2IEEFCQgMgNmSP+7OLnZc4kwwPN6kGGZc8YzjqmrGDysghjlo9ntT/oHwSsJCAOCUSOsInUscPy3N/OOtHKsWTfYjD5ZEV51yd2ae7xEVtI4ljHihHQJwi4lQBj1FPzBcVlw+K7xLkB8f5pnqfRPVkiAOI656H+rE4LxLH+A0TMR/gDARAwQID5GLGH/Nkls/yDZ1hystx0AfDnzB4krnNWEKPfGfAYTUAABFoQYGdyn7ZE5laLTQmuMFUA5DEL5w2LGaMjE7QLzUEABKIIyJySuSVzLGp1wi9NEwB/Zsl5TAt9InZZuiVsFToAARBoQUDmlswxmWstNupc0byaKQIgjlFu4ozeFSrVsfkAWAYBEDCPgMwxmWsy58zoNWEByM0qvl0Y8rQwjIlnPEAABCwm0JRrTzflXkKjJSQA/syZF2qMPZqQBWgMAiBgiIDMvdzsEnkTHEPtZSPDApCXPXM0afxN2QkKCICAPQREAr+em1lSqGf01uqI9q2tbntdbk7xSYzz90StFFHwAAEQsI9AiibOv+VmF+caMSFuAZAf8tFC9I64zm/7d5mNOIw2IOA6AozSGGfFRj4sFKcAcNZJqxfJzyz5VJLrAgOHQCBJBMSJwZ7cp02P92PDcQlAXvbMycKfEaLgAQIg4DACQgRObcrRFpbFWqFbAORxP3F+T6yOsB4EQMABBESO5mUWn6LXEl0CEDnuZwxf59ULFvVAwA4C4RxlbLre8wG6BKCTtmca4Su9dsQTY4JA3AQYo56UwqbqadiuAORmzhpFxMYQ/kAABBQiwMY05i5RW0a3KQCDBr2bqrHQlLY6wDYQAAFnEmBa8CmZw21Z16YApHdIu4UYDWyrA2wDARBwJgFGbFA4h9swL6YA+DNnHyk23tlGW2wCARBwOAGZw0P/q+SQWGaK7a1v4qzhbmKsa+tbsRYEQEAFAjKHfZ34Q7FsbVUAcgfN6inOJF4eqxHWgwAIqENA5nJOzozDW7O4VQFgHYI3E7FOhD8QAAEXEGCdOoTYja050kIAwr9Txui61ipjHQiAgJoExAnB8dnZH3Rvbn0LAdAaaieIyi0qNm+IZRAAAWcT2M86Rgd24L7r91snFloIACMaL9bjAQIg4DICIrevbO7SfgLgzyzOZ4z1a14JyyAAAuoTYIwdnZs9Kzvak/0EgDR2YfRGvAYBEHAXAY1C++0F7BOAETQ/hRNd7C534Q0IeJNATK85v1DmemT7PgHYnb2zQBwj9IhswDMIgIALCTB22K7M3adFPNsnAMT5qMhKPIMACLiXgKaF9uX6PgEQJwj2rXSv6/AMBECAR73ZhwUgP/ujDIGlryh4gAAIKE6gPfPFm/3RTTlPYQEI0l7c6LM9atgOAi4iEMn5sAAwYhAAFwUXroBAewRYU843CQBBAAh/IOAdAowonPNa0xcEcPxP+AMB9QnE4UFfmftaB0rNiKMRqoIACLiEQAeR++KSIMc9/1wSULgBAvEQ0EJ8oMY1CEA80FAXBNxCQOa+PAmIQwC3RBR+eJqAAeczNOLU00BDNAEBEFCdgMh9jRHH3X9UDyTsBwEDBGTua5wIAkD4AwHvEeCMpWlM/Oc91+ExCLiLgCFvOE8T5wB4mqHGaAQCIKA0AUbUXRwCMBwCKB1GGA8CxghwYt3FIQB1JPy1SeDzZQXkxfLJgpH0waxT6a13T6KXXjme7n8kh668ZgCdfGpP6te/S5vMsNH5BBijjprzzYSFdhE4oFsH6nV4JxpwVFfKHnIQjTzzCLr+hoH06JPD6O2/j6BPy0fTa2+dQJNuH0xnjj6CevdJt8tUT4+biPMQgEToebxtSgqjY47tRuddkEGTH8qh/59xcniP4erxR9Ghh6V5nI4a7kMA1IiTMlbKPYbxE46m4jmn0dPP++mU03spY7sXDYUAeDHqSfI5//ge9MgTQ+mD2afSeeMyKDUV0y1J6HUPg4joRoWKRgn06tWJJt0xmD786DS64uoBlN4lxWhXaNeMQKKLEIBECaK9bgIHHZRKE/57IL1fcgoVjOmtux0qWkcAAmAdW/Qcg0C37ql0931Z9MqbwymjX5cYtbA6GQQgAMmgjDFaJXDs4ANp+rsn0eVXDWh1O1ZaTwACYD1jjNAGAZ+4lDjxxoH0/LR8OlAcIrRRFZuaETBjEQJgBkX0kTCBobmH0NvvjaC8/EMS7gsd6CcAAdDPCjUtJtD9wFR65oX88JUCi4dC900EIABNIPDkDAKMUfhKwV2TM0nD7LQ8KEBsOWIMYIRA4dg+9PQLfurc2WekuevbmOUgBMAskujHdAJ5/h70wsvHQwRMJ/trhxCAX1nglQMJDDymG015zk/yi0cONE95kyAAyofQ/Q5k5RxEj/7PUJLnB9zvbXI9hAAklzdGM0jghBE96Y57Mg22dlczM72BAJhJE31ZSqDo7D509nl9LR3Da51DALwWccX9vXnSINyOzMQYQgBMhImurCfQsaOPnpiSi3sLmIQaAmASSHSTPALy3oO33vHb5A3ooJHMNgUCYDZR9JcUAoVje1OuH98bSBQ2BCBRgmhvG4E/3flbfFw4QfoQgAQBorl9BOShwLiL+tlngAtGhgC4IIheduHaCUdT9+6pnkBghZMQACuoos+kEUhPT6HLcEchw7whAIbRoaFTCIw9tw++MGQwGBAAg+DQzDkE5F7A2HPxCUEjEYEAGKGGNo4jcOEl/cjnY46zyyyDrOoHAmAVWRP7zc+ZSckqJ/pnU8EZc+ni8xbShN8vpjdeWUM/bq4z0Rtrujr0sE500ik9rencxb1CAFwcXCOu1deHaOuWPbT26x20rGIbvfjcKioaNY+uu2oxzSrZaKTLpLU5q+DIpI3lloEgAG6JpMV+VAa20YP3BujCcxbQwvmbLB7NWPfHDT+UunbtYKyxR1tBADwaeKNuf7NuJ912yxK6/prF9NPWPUa7saSdPAdw+qjDLenbzk6tHBsCYCVdF/cdWLqNLjl/IQWW/uQoL0eNxmFAPAGBAMRDC3X3I1BTUy/2BD6jmTM27LfezoXMrAPpgG44DNAbAwiAXlKoF5PAw/dXUnnp1pjbk71hyNCDkz2ksuNBAJQNnXMM55zo9klL6LuNuxxhVI6LBMBqoBAAqwl7pP9dOxvovrsCjvB2yDDsAegNBARALynUa5dAddV2WrTA/kuE/X/TFfcJaDdajRUgAI0c8L9JBP485QsKBsUxgUn9GelGXg7sm9HFSFPPtYEAeC7k1jq8Yf0umvH+emsH0dG7GwRAh5sJV4EAJIwQHTQnMKvE/suCffthD6B5XFpbhgC0RgXrEiKworqGarbXJ9RHoo379oUA6GEIAdBDCXXiJvCvhZvjbmNmgx6HppnZnWv7ggC4NrT2OrZyRY2tBqR3SbF1/EQHT1Z7CECySHtsnM2bam31uHNnCICeAEAA9FBCnbgJ/LjZXgHAHoC+kEEA9HFCrTgJbN5UF2cLc6unYw9AF1AIgC5MqBQvgYaGULxNTK3PNHXvD2gqiHY6gwC0AwibjRE4pIe9Z+FrdzcYM9xjrSAAHgt4sty1+zLcrl0QAD2xhgDooYQ6cROwfQ+gNhi3zV5sAAHwYtST4POxg7snYZTYQ+xWdA8gtkfWbIEAWMPV872edkYvWxls2WLvVQhbnY9jcAhAHLBQVR+BY47tRgcfYu9JwPXf7NRnrMdrQQA8PgGscL+gqI8V3cbVp7x9eVwNPFoZAuDRwFvldq9enWjsufYLwPpvnXF/wng421EXAmAHdRePOfGmY0jekcduF+VPm9ltgwrjQwBUiJIiNsp78Z0+0v5f5lm3dift3WvvJxEVCRlBAFSJlMPtTEvz0cNPDHGEleWlWxxhhwpGQABUiJLDbWSM6Ikpw6hf/66OsHRJmXN+pEQvELvqQQDsIu+ice+anEV5+T0c49GScmf9XqFjwLRiCASgFShYpY9A5/QUem5qPhWM6a2vQRJqVYjkx6cA9YOGAOhnhZpRBPr0Tae/vn0CDcs7JGqt/S8//ug7+41QyAIIgELBcoKp8lt+k24fTG++cxId2TvdCSbts6FBnPmfO0c9AdjngA0vIAA2QFdtyNRUjY4b3oPuvDeTSj4+jc67IIM6dnTe1Pn3pz9SLb4FGNf0cl4U4zIflc0mcMABHWjgoG502hmH0xXXDKBnX/TTotKzaMpzfio6u4/Zw5na35zZePePFygEIF5iNtT/fFkBJat8snAkvT79BHro8SE04YaBjjq73xb6rVvqaNF8+3+YtC0bnbgNAuDEqDSz6ctVe5qtwWJzAm+8usb2HyVtbpOeZbvrQADsjoCO8b9aXU8Qgdig5M+QFX+wPnYFbIlJAAIQE42zNkAEYsfj7elrac8efPY/NqHYWyAAsdk4bgtEoGVIftpaR397a23LDVijiwAEQBcm51SCCOwfi6efWqnsu//+ntizBAGwh3tCo0IEGvFVVW6juXO+b1zA/4YIQAAMYbO/kddFIBjk9NDkSvsDobgFEACFA+hlEXhl6peE234lPnkhAIkztLUHL4pAZWAbvfqXr2zlnujgAdg4cgAACzpJREFUTmkPAXBKJBKww0si8HNNPd3+xyUJ0ELTaAIQgGgaCr/2igjccWsFbd9Wr3CknGU6BMBZ8UjIGreLwIvPraKlS3C3n4QmSbPGEIBmQFRfdKsIzJm1kd54ZY3q4Qnb76T/IABOioZJtrhNBORNPh+4N2ASHXQTTQACEE3DRa/dIgKrVv5Mk24qpxA+6m/J7IQAWILVGZ2qLgLVldtp4rWLqa4u6AygLrQCAuDCoEa7pKoILFqwSST/Z7R7t7uSPzo2TngNAXBCFCy2QTURKPlwPf3pD0vw814WzwvZPQRAUvBAUUEE5Hf6H3+4mh6+v8oDEXGGixAAZ8QhKVY4WQQ2bthFV168iD5479uksMAgjQQgAI0cPPO/E0Vg3iff0yXjFtK6tTtdHQcnOgcBcGJULLbJKSKwccPu8CW+u29bSnvqcJ3P4rC32j0EoFUs7l9ppwjU1gbppedW0QXnzKdPF212P2wHewgBcHBwrDYt2SLwyy976bWXv6IxZ86j119ZQ8EGbrWL6L8dAhCAdgC5fXMyRGDTD7U05ckVVDhyHk19fjX98vNet2Nt4Z9TV0AAnBqZJNpllQiUfb6V5PH92LP+Qe9MXyeO8/GhniSGVddQEABdmNxfySwR+OH7Wpr24moqGjWPbpzwOckz/O6np66HEAB1Y2e65fGKQIM4hv9ixc/03jvf0H13LaPzx8yns0f/g16d9hX9uLnOdPvQofkEIADmM1W6x2gRkMfq8h19zVc7KLB0G3380XfhY3h5S66Lzl1Av8udRVdd+i968rHlJH+Zd8P6XUr7bpXxTu4XAuDk6DTZ9uB9CymZ5fKL5lJ+zkw6Y8TH4Xf0S8ctpOuvWUyT71wWPou/4J+b8KGdptio/gQBUD2CsB8EEiAAAUgAHpqCgOoEIACqRxD2O5qA042DADg9QrAPBCwkAAGwEC66BgGnE4AAOD1CsA8ELCQAAbAQLrr2NgEVvIcAqBAl2AgCFhGAAFgEFt2CgAoEIAAqRAk2goBFBCAAFoFFt94moIr3EABVIgU7QcACAhAAC6CiSxBQhQAEQJVIwU4QsIAABMACqOjS2wRU8h4CoFK0YCsImEwAAmAyUHQHAioRgACoFC3YCgImE4AAmAwU3XmbgGreQwBUixjsBQETCUAATISJrkBANQIQANUiBntBwEQCEAATYaIrbxNQ0XsIgIpRg80gYBIBCIBJINENCKhIAAKgYtRgMwiYRAACYBJIdONtAqp6DwFQNXKwGwRMIAABMAEiugABVQlAAFSNHOwGARMIQABMgIguvE1AZe8hACpHD7aDQIIEIAAJAkRzEFCZAARA5ejBdhBIkAAEIEGAaO5tAqp7DwFQPYKwHwQSIAABSAAemoKA6gQgAKpHEPaDQAIEIAAJwENTbxNwg/cQADdEET6AgEECEACD4NAMBNxAQOOc9rjBESt9yM+ZSXYWK31D394lIHNfI8brvIsAnoOAMQJuaMWI12iMEwTADdGEDyAQLwHG6jROVEP4AwEQ8BwBznmdxiAAngs8HAYBSUDmvsYZ4RBA0kABAZ0E3FKNE6vRiNg3hD8QAAHvEWC0SRPHAau85zk8BgEQkLmvMcYgAJgLIOBBAjL3NU4aDgE8GHy4bIyAm1oFg7RKS61t+JqIB93kGHwBARBojwAPVlQXfKn9e/WYHeJs4PL2qmM7CICAewg05jwLadIlRrSA8AcCIOAZApGcDwsAhwB4JvBw1DgBN7WM5HxYAHz1HRaJSwIhNzkIX0AABFonIHO9NsgWyq1hAfhs5ahtxFi1XIECAiDgcgIi16urC7ZLL8MCIF8Q55+Hn/EfCICAqwlEjv+lk78KAGNz5AoUEACBlgTctCYU0vbl+j4B6BzoMlPsBWx2k6PwBQRAYH8C4uTflvSqzvMia/cJwAI6uUGcB/hbZAOeQQAE3EdA7P7/XzjXm1zbJwDh5RCHAIRB4D8QcCeBEGmvR3umRS+UVhWJE4F8TfQ6vAYBrxNwi//i8t/q8sDoQLQ/+wmA3MCJTZfPKCAAAi4jwFiLPfwWAlBPDU8Tp+0ucx3ugICnCXDiNUFf2pTmEFoIQCBwdo2oPK15RSyDAAioTIA9U1Fx+s/NPWghALJCsD71GSJeK1+jgICXCbjDd17b2ru/9K1VAaj4YtQPnNNfZQUUEAAB1Qmwaa29+0uvWhUAuYEHQw8T5zvkaxQQAAFFCYgc5nV7H4xlfUwBKF8+dkOI6JFYDbEeBEDA+QRkDpetOuenWJbGFADZYNfeuv8VJwRXytcoIOA1Asr7y2mVzOG2/GhTAFauHFfPQ74/ttUBtoEACDiTQIhrf5A53JZ1bQqAbFheNXoO5/SxfI0CAiCgCgE+Q+Zue9a2KwCyAxYMXUH4cJBEgQICjicgDttrakMdx+sxVJcAlC4fszlE7Pd6OkQdEHADAZV9CIW0K6qqRv6oxwddAiA7Kq8seF88PyMKHiAAAs4l8MySqoJivebpFgDZYYOv163ifAB+Q0DCQAEBhxEQu/7lnQJdJsVjVlwCUFExbK8Y5EIhArviGQR1QQAErCXAiXbvZb7zo2/2oWfEuARAdlheWbSCGLtAvG4QBQ8QcB0BBR0SucjGLVs2+tt4bY9bAOQAZYGCWRRil3HOQ3IZBQRAwB4CnIscFLkYzkkDJhgSADlOaVWBvLnARPkaBQRAwDYCE5ty0ZABhgVAjlZWWTQ1xPkd8jUKCIBAcgnI3JM5mMioCQmAHFicE3gsxFlcZx5lOxQQcCIBFWwSJ+HFOT+6WeZeovYmLADSgPLKgqd4iF8rXouTEeJ/PEAABCwiwIOM07jSQKEpn8kxRQCkp2VVRS9zYmOFOuESoQSCAgImE+DiUl8o5CsorSp8z6yuTRMAaZA8E8kZP5kTr5HLKCAAAuYQ4ERbWJCdqOcLPvGMaKoAyIHLA0XloaA2lDhVyGUUEFCFgGPtFLkUCrL80uoC03PKdAGQEJdUF6xtSOl1HOf8cXFIIMRLrkUBARCIh0Bj7vAnZS7JnIqnrd66lgiAHFx+bLissuh2xkIjiXP86KiEggICegmInJG5UxooulXmkt5m8dazTAAihpQGxswN7fVli0OC1xoVLbIFzyAAAs0JNOYIf53vaThW5k7z7WYvWy4A0uDylaM3lVYWXk0hGs6J4x6DEgqKowg4whhOS0nkSGmg6Kq2buRppq1JEYCIwWXVhZ91DnTNEucGbhQnBn6JrMczCHiZQFMu3FxaWZArcySZLJIqANIx+XVFcW7gz7VBliEcv18cGmyT61FAwHMEOG0Lcf6AzIXGD/awULIZJF0AIg5WVxdsLwsU3teQQr3FHsEt4thnY2QbnkHAzQTEfF8n/LtBzv3yyqLJMhfEsi0P2wQg4m1FReHussqiKcGUXv2F/F0qrhhUR7bhGQSSQSBpY3BeHeLssrLKuqPEO/7zcu4nbewYA9kuABG75KWO8kDh9NLKokwe4v2FEMifM4r7BgeR/vAMAs4gwNcQZ/fKOS3ndnllwVtE44LOsI3IMQIQDaSsqmidgHWvUMmMEOMjiNOzoiyNroPXIOBUAmIXf5mYr8/KuVsaKDpKnNx7UM5pJ9rrSAGIBlW+rGhhaWXhTaIMbfBRupDOkzmxuwTkmeKS4g/RdfEaBJJNQM7Bprl4t5ybco6WVRYNEfP1Jjl3k21PvOM5XgCiHZLHTEsChQvKAgWPCMiFZYGiw3cH2UFi9+pUUe9mcSLxVfG8QKjvUhGU1WJ5owgQvpgkoODROoG21obnDqfv5FySc0qU+aL+X8TyjfLdXc49OQeb5uLDcm7KOSrqKPP4DwAAAP//++JW7AAAAAZJREFUAwB3dvkaKOpEJwAAAABJRU5ErkJggg==";
  var I = {"navBookingStats": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 3v18h18\"/><path d=\"M7 15l4-4 3 3 5-6\"/></svg>", "navBooking": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"17\" rx=\"2\"/><path d=\"M16 2v4M8 2v4M3 10h18\"/><path d=\"m9 15 2 2 4-4\"/></svg>", "navLandingTypes": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M9 21V9\"/></svg>", "navCallPages": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"5\" width=\"14\" height=\"14\" rx=\"2\"/><path d=\"m22 8-6 4 6 4z\"/></svg>", "navOfferDoc": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z\"/><path d=\"M14 3v5h5\"/><path d=\"M12 11l1.1 2.3 2.4.3-1.8 1.6.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.6 2.4-.3z\"/></svg>", "navClients": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2\"/><path d=\"M9 3.5h6v2.5H9z\"/><path d=\"m9 13 2 2 4-4\"/></svg>", "navHome": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-3px;\"><path d=\"M3 10.5 12 3l9 7.5\"/><path d=\"M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5\"/></svg>", "navDashboard": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-3px;\"><rect x=\"3\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"3\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"14\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/><rect x=\"3\" y=\"14\" width=\"7\" height=\"7\" rx=\"1\"/></svg>", "navTasks": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-3px;\"><path d=\"M9 11l3 3L22 4\"/><path d=\"M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11\"/></svg>", "navCalendar": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-3px;\"><rect x=\"3\" y=\"4\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"M16 2v4M8 2v4M3 10h18\"/></svg>", "navSequences": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-3px;\"><rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/><path d=\"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7\"/></svg>", "navCampaigns": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-3px;\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><circle cx=\"12\" cy=\"12\" r=\"6\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/></svg>", "navScheduled": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-3px;\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><polyline points=\"12 6 12 12 16 14\"/></svg>", "navLinkedinSeq": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" xmlns=\"http://www.w3.org/2000/svg\"><path fill=\"currentColor\" d=\"M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452z\"/></svg>", "navLinkedinPost": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-3px;\"><path d=\"M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7\"/><path d=\"M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z\"/></svg>", "navChat": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-3px;\"><path d=\"M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z\"/></svg>", "navTrash": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-3px;\"><polyline points=\"3 6 5 6 21 6\"/><path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/><line x1=\"10\" y1=\"11\" x2=\"10\" y2=\"17\"/><line x1=\"14\" y1=\"11\" x2=\"14\" y2=\"17\"/></svg>", "navSettings": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-3px;\"><circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z\"/></svg>", "navTeam": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/><path d=\"M22 21v-2a4 4 0 0 0-3-3.87\"/><path d=\"M16 3.13a4 4 0 0 1 0 7.75\"/></svg>", "navBilling": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"5\" width=\"20\" height=\"14\" rx=\"2\"/><path d=\"M2 10h20\"/></svg>", "navHelp": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\"/><path d=\"M12 17h.01\"/></svg>", "navSignOut": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\"/><path d=\"m16 17 5-5-5-5\"/><path d=\"M21 12H9\"/></svg>", "navLibrary": "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20\"/><path d=\"M8 7h8\"/><path d=\"M8 11h6\"/></svg>"};
  I.navInstagramAnalytics = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/></svg>';
  I.navInstagramDm = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg>';
  var SUN = "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41\"/></svg>", MOON = "<svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z\"/></svg>";
  var seg = (location.pathname.split('/').pop() || 'home').toLowerCase();          // works for /dashboard and /dashboard.html
  var here = /\.html$/.test(seg) ? seg : seg + '.html';
  var isHome = here === 'home.html' || here === '' || here === 'index.html';
  // Which item is "active" on which page.
  var ACTIVE = {'home.html': 'navHome', 'boards.html': 'navDashboard', 'dashboard.html': 'navDashboard', 'statistics.html': 'navDashboard', 'boards-trash.html': 'navDashboard',
    'tasks.html': 'navTasks', 'calendar.html': 'navCalendar', 'sequences.html': 'navSequences', 'sequence-builder.html': 'navSequences', 'campaigns.html': 'navCampaigns',
    'scheduled-emails.html': 'navScheduled', 'linkedin-dm-log.html': 'navLinkedinSeq', 'instagram-dm-log.html': 'navInstagramDm', 'instagram-analytics.html': 'navInstagramAnalytics', 'linkedin-post-composer.html': 'navLinkedinPost',
    'chat.html': 'navChat', 'client-processes.html': 'navClients', 'call-pages.html': 'navLandingTypes', 'landing-pages.html': 'navLandingTypes', 'booking-pages.html': 'navBooking', 'booking-analytics.html': 'navBookingStats', 'vsl-pages.html': 'navLandingTypes', 'offer-doc.html': 'navOfferDoc', 'content-writer.html': 'navContentWriter', 'library.html': 'navLibrary', 'team.html': 'navTeam', 'trash.html': 'navTrash', 'account.html': 'navSettings', 'email-settings.html': 'navSettings',
    'notification-settings.html': 'navSettings', 'billing.html': 'navBilling', 'help-center.html': 'navHelp', 'feedback.html': 'navHelp'};
  var active = ACTIVE[here] || '';
  // The current board (if the page was opened for one) is carried along.
  var board = new URLSearchParams(location.search).get('board');
  var q = board ? '?board=' + encodeURIComponent(board) : '';
  // Client processes is only for PalaTrack's owner: everyone else doesn't see it (the page and the database check it too)
  var OWNER_EMAILS = ['gabriele.oizaz@pala-consultancy.com'];
  var OWNER_SEEN = false; try { OWNER_SEEN = localStorage.getItem('ptOwner') === '1'; } catch (e) {}
  // Offer Doc: only for you and the clients you switched on (in Client processes). Remembered from the last visit.
  var OFFER_SEEN = false; try { OFFER_SEEN = localStorage.getItem('ptOfferDoc') === '1'; } catch (e) {}
  var SETS = /^nav(Settings|Billing|Help)$/.test(active);   // on a settings, billing or help page: the menu starts open
  var SVGO = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">';
  var SET_IC = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
  var SUB = {user: SVGO + '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>', card: SVGO + '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>',
    book: SVGO + '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>', chat: SVGO + '<path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/></svg>',
    lock: SVGO + '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>', tour: SVGO + '<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/></svg>'};
  window.__ptsSubIcon = SUB.tour;
  function sub(id, href, label, ic){
    var on = id && id === active;
    return '<a' + (id ? ' id="' + id + '"' : '') + ' class="pts-subitem' + (on ? ' active' : '') + '" href="' + href + '"' + (on ? ' aria-current="page"' : '') + '><span class="pts-subic">' + ic + '</span>' + label + '</a>';
  }
  function link(id, href, label){
    return '<a class="seq-sidebar-link' + (id === active ? ' active' : '') + '" id="' + id + '" href="' + href + '"' + (id === active ? ' aria-current="page"' : '') + '>' +
      '<span class="icon">' + (I[id] || '') + '</span> <span class="pts-label">' + label + '</span></a>';
  }
  // The sections (Email, LinkedIn…) fold open and closed. The section of the page you're on is always open;
  // the others remember how you left them (in this browser).
  var OPEN = {}; try { OPEN = JSON.parse(localStorage.getItem('ptsGroups') || '{}') || {}; } catch (e) {}
  function group(key, label, ids, inner, labelId, hide) {
    var on = ids.indexOf(active) >= 0 || OPEN[key] === true;
    return '<button type="button" class="seq-sidebar-label pts-grp-h' + (on ? ' open' : '') + '" data-grp="' + key + '" aria-expanded="' + on + '"' +
      (labelId ? ' id="' + labelId + '"' : '') + (hide ? ' style="display:none"' : '') + '>' + label +
      '<svg class="pts-grp-chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>' +
      '<div class="pts-grp' + (on ? ' open' : '') + '" data-grp-body="' + key + '"><div class="pts-grp-in">' + inner + '</div></div>';
  }
  var html =
    '<a class="pts-brand" href="home.html" aria-label="PalaTrack home"><span class="seq-sidebar-logo pts-logo"><img id="sidebarLogoImg" src="' + LOGO + '" alt=""></span><span class="pts-word">PalaTrack</span></a>' +
    '<div class="seq-sidebar-user pts-user" id="seqSidebarUser">' +
      '<div class="seq-sidebar-avatar" id="seqSidebarAvatar">?</div>' +
      '<div class="pts-user-text"><span id="seqSidebarUserName">…</span><small id="ptsUserSub"></small></div>' +
    '</div>' +
    // kept for the Home page's own code (it fills these in); hidden
    '<div hidden><span id="settingsAvatar"></span><span id="settingsUserName"></span><span id="settingsUserEmail"></span><span id="settingsUserRole"></span></div>' +
    '<nav class="seq-sidebar-nav" aria-label="Main">' +
      link('navHome', 'home.html', 'Home') +
      link('navDashboard', 'boards.html', 'Lead boards') +
      link('navTasks', 'tasks.html', 'Time management') +
      link('navCalendar', 'calendar.html', 'Calendar') +
      group('email', 'Email', ['navSequences', 'navCampaigns', 'navScheduled'],
        link('navSequences', 'sequences.html' + q, 'Sequences') +
        link('navCampaigns', 'campaigns.html' + q, 'Email campaigns') +
        link('navScheduled', 'scheduled-emails.html' + q, 'Scheduled')) +
      group('linkedin', 'LinkedIn', ['navLinkedinSeq', 'navLinkedinPost', 'navContentWriter'],
        link('navLinkedinSeq', 'linkedin-dm-log.html' + q, 'LinkedIn DM log') +
        link('navLinkedinPost', 'linkedin-post-composer.html' + q, 'LinkedIn Post') +
        link('navContentWriter', 'content-writer.html', 'Content writer')) +
      group('instagram', 'Instagram', ['navInstagramDm', 'navInstagramAnalytics'],
        link('navInstagramDm', 'instagram-dm-log.html' + q, 'Instagram DM log') +
        link('navInstagramAnalytics', 'instagram-analytics.html' + q, 'Analytics')) +
      group('landing', 'Landing pages', ['navLandingTypes', 'navBooking', 'navBookingStats'],
        link('navLandingTypes', 'landing-pages.html', 'Types') +
        link('navBooking', 'booking-pages.html', 'Booking pages') +
        link('navBookingStats', 'booking-analytics.html', 'Booking analytics')) +
      // Clients: only shows when there's something in it for you (Client processes is yours only; Offer Doc is for the clients you invite)
      group('clients', 'Clients', ['navClients', 'navOfferDoc'],
        link('navClients', 'client-processes.html', 'Client processes').replace('<a ', '<a data-owner-only="1"' + (OWNER_SEEN ? '' : ' style="display:none"') + ' ') +
        link('navOfferDoc', 'offer-doc.html', 'Offer Doc').replace('<a ', '<a data-offerdoc-only="1"' + (OWNER_SEEN || OFFER_SEEN ? '' : ' style="display:none"') + ' '),
        'ptsClientsLabel', !(OWNER_SEEN || OFFER_SEEN)) +
      group('workspace', 'Workspace', ['navChat', 'navLibrary', 'navTeam'],
        link('navChat', 'chat.html', 'Team chat') +
        link('navLibrary', 'library.html', 'Library') +
        link('navTeam', 'team.html', 'Team')) +
      '<a id="navTrash" href="trash.html" hidden aria-hidden="true" tabindex="-1" style="display:none"></a>' +   // kept invisible: pages set its link on start
    '</nav>' +
    '<div class="seq-sidebar-bottom pts-bottom">' +
      '<div class="theme-toggle-row pts-theme">' +
        '<button type="button" class="theme-toggle-btn" id="themeLightBtn">' + SUN + ' <span>Light</span></button>' +
        '<button type="button" class="theme-toggle-btn" id="themeDarkBtn">' + MOON + ' <span>Dark</span></button>' +
      '</div>' +
      // Settings opens a small menu: your account, billing & plans, and help (the ids stay, so every page's code keeps working)
      '<button type="button" class="seq-sidebar-link pts-help' + (SETS ? ' active' : '') + '" id="helpMenuToggle" aria-expanded="' + (SETS ? 'true' : 'false') + '" aria-controls="helpSubmenu">' +
        '<span class="icon">' + SET_IC + '</span> <span class="pts-label">Settings</span><span class="pts-chev" id="helpMenuChevron" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></span></button>' +
      '<div class="help-submenu pts-sub' + (SETS ? ' open' : '') + '" id="helpSubmenu">' +
        sub('navSettings', 'account.html', 'Account', SUB.user) +
        sub('navBilling', 'billing.html', 'Billing &amp; plans', SUB.card) +
        sub('', 'help-center.html', 'Help center', SUB.book) +
        sub('', 'feedback.html', 'Send feedback', SUB.chat) +
        sub('', 'privacy-policy.html', 'Privacy policy', SUB.lock) +
      '</div>' +
      '<button type="button" class="seq-sidebar-link pts-signout" id="signOutItem"><span class="icon">' + I.navSignOut + '</span> <span class="pts-label">Sign out</span></button>' +
    '</div>';

  var css = '' +
    '.pts-host{--pts-soft:#F8FBFE;--pts-line:#E9F0F8;width:232px !important;flex-shrink:0;background:var(--panel);border-right:1px solid var(--border);display:flex;flex-direction:column;padding:18px 12px 14px !important;overflow-y:auto;box-sizing:border-box;scrollbar-width:none;-ms-overflow-style:none;}' +
    '.pts-host::-webkit-scrollbar{display:none;width:0;height:0;}' +
    'html[data-theme="dark"] .pts-host{--pts-soft:#1A1A1D;--pts-line:#232326;}' +
    'aside.home-sidebar.pts-host{position:fixed;top:0;left:0;bottom:0;z-index:10;}' +
    'body.pts-on-home .app{margin-left:232px !important;}' +
    '@media (max-width:900px){body.pts-on-home aside.home-sidebar.pts-host{display:none !important;} body.pts-on-home .app{margin-left:0 !important;}}' +
    '.pts-host > *{flex-shrink:0;}' +
    '.pts-host .pts-logo{display:block;flex-shrink:0;width:36px;height:36px;min-height:36px;border-radius:10px;overflow:hidden;margin:0 0 16px 6px;box-shadow:0 3px 8px rgba(28,91,158,0.28);}' +
    '.pts-host .pts-logo img{width:100%;height:100%;display:block;}' +
    // the logo with the name next to it
    '.pts-host .pts-brand{display:flex;align-items:center;gap:10px;margin:0 0 16px 6px;text-decoration:none;flex-shrink:0;}' +
    '.pts-host .pts-brand .pts-logo{margin:0 !important;}' +
    '.pts-host .pts-word{font:800 18px/1 \'Sora\',\'Inter\',sans-serif;letter-spacing:-.02em;color:var(--ink,#1B2430);white-space:nowrap;}' +
    '.pts-host .pts-brand:hover .pts-word{color:var(--brand-dark,#1C5B9E);}' +
    '.pts-host .pts-user{display:flex;align-items:center;gap:10px;padding:8px;margin:0 0 16px;border-radius:12px;background:var(--panel-alt,var(--pts-soft));}' +
    '.pts-host .seq-sidebar-avatar{width:34px;height:34px;border-radius:50%;flex-shrink:0;display:grid;place-items:center;background:var(--panel);color:var(--teal);font:700 12px Inter,sans-serif;border:1px solid var(--border);overflow:hidden;}' +
    '.pts-host .seq-sidebar-avatar img{width:100%;height:100%;object-fit:cover;}' +
    '.pts-host .pts-user-text{min-width:0;display:flex;flex-direction:column;}' +
    '.pts-host .pts-user-text span{font:700 13px Inter,sans-serif;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
    '.pts-host .pts-user-text small{font:500 11.5px Inter,sans-serif;color:var(--slate);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}' +
    '.pts-host .pts-user-text small:empty{display:none;}' +
    '.pts-host .seq-sidebar-nav{display:flex;flex-direction:column;gap:2px;}' +
    '.pts-host .seq-sidebar-link{display:flex;align-items:center;gap:10px;width:100%;padding:8px 10px;border:0;background:none;border-radius:9px;font:600 13.5px Inter,sans-serif;color:var(--slate);text-decoration:none;cursor:pointer;text-align:left;box-sizing:border-box;transition:background .12s,color .12s;}' +
    '.pts-host .seq-sidebar-link .icon{width:18px;display:inline-flex;justify-content:center;flex-shrink:0;}' +
    '.pts-host .seq-sidebar-link:hover{background:var(--panel-alt,var(--pts-soft));color:var(--ink);}' +
    '.pts-host .seq-sidebar-link.active{background:var(--panel-alt,var(--pts-soft));color:var(--teal);}' +
    '.pts-host .seq-sidebar-link:focus-visible{outline:2px solid var(--teal);outline-offset:1px;}' +
    '.pts-host .pts-label{flex:1;min-width:0;}' +
    '.pts-host .seq-sidebar-label{font:700 10.5px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--slate-light,#8CA0B3);padding:14px 10px 4px;}' +
    '.pts-host .pts-grp-h{display:flex;align-items:center;justify-content:space-between;width:100%;border:0;background:none;cursor:pointer;text-align:left;border-radius:8px;margin-top:2px;transition:color .15s;}' +
    // calm grey headings everywhere (also during the Christmas theme), the same size on every page
    '.pts-host .seq-sidebar-label.pts-grp-h{font:600 11px/1.2 Inter,sans-serif !important;letter-spacing:.08em !important;text-transform:uppercase !important;color:#9A9FA8 !important;padding:16px 10px 5px !important;}' +
    'html[data-theme="dark"] .pts-host .seq-sidebar-label.pts-grp-h{color:#71717A !important;}' +
    '.pts-host .seq-sidebar-label.pts-grp-h:hover{color:var(--ink,#1B2430) !important;}' +
    'html[data-theme="dark"] .pts-host .seq-sidebar-label.pts-grp-h:hover{color:#EDEDEF !important;}' +
    '.pts-host .pts-grp-h:focus-visible{outline:2px solid #3730B3;outline-offset:-2px;}' +
    '.pts-host .pts-grp-chev{flex:none;opacity:.7;transform:rotate(-90deg);transition:transform .2s ease;}' +
    '.pts-host .pts-grp-h.open .pts-grp-chev{transform:none;}' +
    '.pts-host .pts-grp{display:grid;grid-template-rows:0fr;transition:grid-template-rows .22s ease;}' +
    '.pts-host .pts-grp.open,.pts-host.pts-touring .pts-grp{grid-template-rows:1fr;}' +
    '.pts-host .pts-grp-in{overflow:hidden;min-height:0;display:flex;flex-direction:column;}' +
    '.pts-host .pts-grp:not(.open) .pts-grp-in{visibility:hidden;}' +
    '.pts-host.pts-touring .pts-grp .pts-grp-in{visibility:visible;}' +
    // a closed section with a count in it shows a small dot, so nothing gets missed
    '.pts-host .pts-grp-h:not(.open):has(+ .pts-grp .pt-li-badge)::after{content:"";width:7px;height:7px;border-radius:50%;background:#3730B3;margin-left:auto;margin-right:8px;}' +
    '.pts-host .pts-bottom{margin-top:auto;padding-top:12px;border-top:1px solid var(--border-soft,var(--pts-line));display:flex;flex-direction:column;gap:2px;}' +
    '.pts-host .pts-theme{display:flex;gap:4px;margin:0 0 8px;background:var(--panel-alt,var(--pts-soft));border-radius:11px;padding:3px;}' +
    '.pts-host .pts-theme .theme-toggle-btn{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;padding:7px 6px;border:0;border-radius:8px;background:none;color:var(--slate);font:600 12.5px Inter,sans-serif;cursor:pointer;}' +
    '.pts-host .pts-theme .theme-toggle-btn:hover{color:var(--ink);}' +
    '.pts-host .pts-theme .theme-toggle-btn.active{background:var(--panel);color:var(--ink);box-shadow:0 1px 2px rgba(16,24,40,.08);}' +
    '.pts-host .pts-theme .theme-toggle-btn.pt-sound-btn{flex:0 0 36px;}' +
    '.pts-host .pts-chev{margin-left:auto;display:flex;color:var(--slate-light,#94A3B8);transition:transform .15s;}' +
    '.pts-host .pts-help[aria-expanded="true"] .pts-chev{transform:rotate(180deg);}' +
    '.pts-host .pts-sub{display:none;flex-direction:column;gap:1px;padding:2px 0 4px 38px;}' +
    '.pts-host .pts-sub.open{display:flex;}' +
    '.pts-host .pts-sub{padding:2px 0 6px 22px !important;}' +
    '.pts-host .pts-sub a{display:flex;align-items:center;gap:9px;font:500 13px Inter,sans-serif;color:var(--slate);text-decoration:none;padding:7px 10px;border-radius:8px;}' +
    '.pts-host .pts-sub a .pts-subic{display:flex;color:var(--slate-light,#94A3B8);} .pts-host .pts-sub a:hover .pts-subic{color:var(--ink);}' +
    '.pts-host .pts-sub a.active{background:var(--panel-alt,var(--pts-soft));color:var(--ink);font-weight:600;} .pts-host .pts-sub a.active .pts-subic{color:var(--ink);}' +
    '.pts-host .pts-sub a:hover{background:var(--panel-alt,var(--pts-soft));color:var(--ink);}' +
    '.pts-host .pts-signout{color:#B42338;}' +
    '.pts-host .pts-signout:hover{background:rgba(216,58,82,.08);color:#B42338;}' +
    '.pts-host .pt-li-badge{margin-left:auto;}';

  // ----- the high-end look: calm neutral panel, a white pill for the page you're on, no colored glows -----
  css += [
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw){--he-bg:#FAFAF9;--he-line:#EAE9E6;--he-tx:#4B4F58;--he-ic:#8E929B;--he-ink:#0C0E13;--he-hov:rgba(12,14,19,.045);--he-on:#FFFFFF;--he-ring:0 0 0 1px rgba(12,14,19,.07),0 1px 2px rgba(12,14,19,.06);--he-lbl:#A0A3AA;background:var(--he-bg) !important;border-right:1px solid var(--he-line) !important;padding:20px 12px 14px !important;}',
    'html[data-theme="dark"]:root .pts-host.pts-host.pts-host:not(.pt-hw){--he-bg:var(--panel);--he-line:rgba(255,255,255,.07);--he-tx:#B4B4BB;--he-ic:#8B8B94;--he-ink:#F2F3F8;--he-hov:rgba(255,255,255,.045);--he-on:rgba(255,255,255,.075);--he-ring:inset 0 0 0 1px rgba(255,255,255,.07);--he-lbl:#6E6E77;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-brand{gap:10px;margin:0 0 18px 8px;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-logo{width:30px !important;height:30px !important;min-height:30px !important;border-radius:8px !important;box-shadow:0 1px 2px rgba(12,14,19,.14),0 0 0 1px rgba(12,14,19,.04) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-word{font:700 16.5px/1 "Inter Tight","Inter",sans-serif !important;letter-spacing:-.025em !important;color:var(--he-ink) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-brand:hover .pts-word{color:var(--he-ink) !important;opacity:.75;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-user{gap:10px;padding:8px 10px 8px 8px !important;margin:0 0 14px !important;border-radius:12px !important;background:var(--he-on) !important;box-shadow:var(--he-ring);}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-avatar{width:30px !important;height:30px !important;border:0 !important;background:#EDECE8 !important;color:var(--he-ink) !important;font:600 11.5px Inter,sans-serif !important;}',
    'html[data-theme="dark"]:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-avatar{background:rgba(255,255,255,.1) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-user-text span{font:600 13px/1.25 Inter,sans-serif !important;color:var(--he-ink) !important;letter-spacing:-.005em;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-user-text small{font:400 11.5px/1.3 Inter,sans-serif !important;color:var(--he-ic) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-nav{gap:1px !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-link{gap:10px;padding:7px 10px !important;border-radius:8px !important;font:500 13.5px/1.35 Inter,sans-serif !important;color:var(--he-tx) !important;letter-spacing:-.005em;transition:background .12s,color .12s;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-link .icon{opacity:1 !important;color:var(--he-ic);transition:color .12s;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-link .icon svg{width:16px;height:16px;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-link:hover{background:var(--he-hov) !important;color:var(--he-ink) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-link:hover .icon{color:var(--he-ink);}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-link.active{background:var(--he-on) !important;color:var(--he-ink) !important;font-weight:600 !important;box-shadow:var(--he-ring);}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-link.active .icon{color:var(--he-ink);}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-link:focus-visible{outline:2px solid var(--he-ink) !important;outline-offset:1px;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-label.pts-grp-h{font:600 10.5px/1.2 Inter,sans-serif !important;letter-spacing:.1em !important;color:var(--he-lbl) !important;padding:18px 10px 6px !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-label.pts-grp-h:hover{color:var(--he-ink) !important;}',
    'html[data-theme="dark"]:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-label.pts-grp-h{color:var(--he-lbl) !important;} html[data-theme="dark"]:root .pts-host.pts-host.pts-host:not(.pt-hw) .seq-sidebar-label.pts-grp-h:hover{color:var(--he-ink) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-grp-chev{opacity:.55 !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-grp-h:not(.open):has(+ .pts-grp .pt-li-badge)::after{background:var(--he-ink) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-bottom{padding-top:12px !important;border-top:1px solid var(--he-line) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-theme{margin:0 0 8px !important;background:var(--he-hov) !important;border-radius:10px !important;padding:3px !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-theme .theme-toggle-btn{padding:6px !important;border-radius:7px !important;color:var(--he-ic) !important;font:500 12.5px Inter,sans-serif !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-theme .theme-toggle-btn:hover{color:var(--he-ink) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-theme .theme-toggle-btn.active{background:var(--he-on) !important;color:var(--he-ink) !important;font-weight:600 !important;box-shadow:var(--he-ring) !important;}',
    'html[data-theme="dark"]:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-theme .theme-toggle-btn.active{background:rgba(255,255,255,.1) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-chev{color:var(--he-ic) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-sub{padding:2px 0 6px 18px !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-sub a{font:500 13px Inter,sans-serif !important;color:var(--he-tx) !important;padding:6px 10px !important;border-radius:8px !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-sub a .pts-subic{color:var(--he-ic) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-sub a:hover{background:var(--he-hov) !important;color:var(--he-ink) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-sub a.active{background:var(--he-on) !important;color:var(--he-ink) !important;font-weight:600 !important;box-shadow:var(--he-ring);}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-sub a.active .pts-subic,html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-sub a:hover .pts-subic{color:var(--he-ink) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-signout{color:var(--he-tx) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-signout .icon{color:var(--he-ic) !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-signout:hover,html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-signout:hover .icon{color:#B42338 !important;}',
    'html:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-signout:hover{background:rgba(180,35,56,.06) !important;}',
    'html[data-theme="dark"]:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-signout:hover,html[data-theme="dark"]:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-signout:hover .icon{color:#FF8A9A !important;}',
    'html[data-theme="dark"]:root .pts-host.pts-host.pts-host:not(.pt-hw) .pts-signout:hover{background:rgba(255,99,120,.08) !important;}'
  ].join('');
  // during Christmas / Halloween the panel keeps its seasonal colours, but gets the same spacing and type
  css += [
    'html:root .pts-host.pts-host.pts-host{padding:20px 12px 14px !important}',
    'html:root .pts-host.pts-host.pts-host .pts-brand{gap:10px;margin:0 0 18px 8px}',
    'html:root .pts-host.pts-host.pts-host .pts-logo{width:30px !important;height:30px !important;min-height:30px !important;border-radius:8px !important}',
    'html:root .pts-host.pts-host.pts-host .pts-word{font:700 16.5px/1 "Inter Tight","Inter",sans-serif !important;letter-spacing:-.025em !important}',
    'html:root .pts-host.pts-host.pts-host .pts-user{gap:10px;padding:8px 10px 8px 8px !important;margin:0 0 14px !important;border-radius:12px !important}',
    'html:root .pts-host.pts-host.pts-host .seq-sidebar-avatar{width:30px !important;height:30px !important;font:600 11.5px Inter,sans-serif !important}',
    'html:root .pts-host.pts-host.pts-host .pts-user-text span{font:600 13px/1.25 Inter,sans-serif !important;letter-spacing:-.005em}',
    'html:root .pts-host.pts-host.pts-host .pts-user-text small{font:400 11.5px/1.3 Inter,sans-serif !important}',
    'html:root .pts-host.pts-host.pts-host .seq-sidebar-nav{gap:1px !important}',
    'html:root .pts-host.pts-host.pts-host .seq-sidebar-link{gap:10px;padding:7px 10px !important;border-radius:8px !important;font:500 13.5px/1.35 Inter,sans-serif !important;letter-spacing:-.005em;transition:background .12s,color .12s}',
    'html:root .pts-host.pts-host.pts-host .seq-sidebar-link .icon{transition:color .12s}',
    'html:root .pts-host.pts-host.pts-host .seq-sidebar-link .icon svg{width:16px;height:16px}',
    'html:root .pts-host.pts-host.pts-host .seq-sidebar-label.pts-grp-h{font:600 10.5px/1.2 Inter,sans-serif !important;letter-spacing:.1em !important;padding:18px 10px 6px !important}',
    'html:root .pts-host.pts-host.pts-host .pts-theme{margin:0 0 8px !important;border-radius:10px !important;padding:3px !important}',
    'html:root .pts-host.pts-host.pts-host .pts-theme .theme-toggle-btn{padding:6px !important;border-radius:7px !important;font:500 12.5px Inter,sans-serif !important}',
    'html:root .pts-host.pts-host.pts-host .pts-sub{padding:2px 0 6px 18px !important}',
    'html:root .pts-host.pts-host.pts-host .pts-sub a{font:500 13px Inter,sans-serif !important;padding:6px 10px !important;border-radius:8px !important}'
  ].join('');

  var host = document.currentScript && document.currentScript.previousElementSibling;
  if(!host || !host.hasAttribute('data-pt-sidebar')) host = document.querySelector('[data-pt-sidebar]');
  if(!host) return;
  var st = document.createElement('style'); st.id = 'pts-styles'; st.textContent = css; document.head.appendChild(st);
  // Boards always goes to the boards overview. Some pages still have older code that
  // sets this link to a board's dashboard; this keeps it pointing at Boards.
  function lockHref(id, href){
    var el = document.getElementById(id); if(!el) return;
    try{ Object.defineProperty(el, 'href', {configurable: true, get: function(){ return new URL(href, location.href).href; }, set: function(){}}); }catch(e){}
    // …and the attribute itself (that's what a click follows)
    new MutationObserver(function(){ if(el.getAttribute('href') !== href) el.setAttribute('href', href); }).observe(el, {attributes: true, attributeFilter: ['href']});
    el.setAttribute('href', href);
  }
  host.classList.add('pts-host');
  host.setAttribute('aria-label', 'Side panel');
  host.innerHTML = html;
  host.addEventListener('click', function (e) {
    var h = e.target.closest('.pts-grp-h'); if (!h) return;
    var key = h.getAttribute('data-grp'), body = host.querySelector('[data-grp-body="' + key + '"]'), on = !h.classList.contains('open');
    h.classList.toggle('open', on); h.setAttribute('aria-expanded', on); if (body) body.classList.toggle('open', on);
    OPEN[key] = on; try { localStorage.setItem('ptsGroups', JSON.stringify(OPEN)); } catch (err) {}
  });
  if(isHome) document.body.classList.add('pts-on-home');

  // ----- Fold the side panel (landing page pages, on a computer) -----
  // A small button folds the panel into a slim icon rail, so the editor and its preview get the room.
  // The choice is remembered in this browser. Ctrl+\ (Cmd+\ on a Mac) does the same.
  (function foldPanel(){
    var FOLD_PAGES = ['vsl-pages.html', 'call-pages.html', 'landing-pages.html', 'booking-pages.html', 'booking-analytics.html'];
    if (FOLD_PAGES.indexOf(here) < 0) return;
    var KEY = 'ptsFolded', root = document.documentElement;
    var FOLD_IC = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/><path class="pts-fold-arrow" d="m16 10-2 2 2 2"/></svg>';
    var mac = /Mac|iPhone|iPad/.test(navigator.platform || '');
    var fs = document.createElement('style'); fs.id = 'pts-fold-styles';
    var F = 'html:root.pts-folded body:not(.pts-phone) .pts-host.pts-host.pts-host.pts-host';
    fs.textContent = '' +
      '.pts-host{position:relative;}' +
      'aside.home-sidebar.pts-host{position:fixed;}' +
      '.pts-host .pts-fold{position:absolute;top:20px;right:10px;width:30px;height:30px;display:flex;align-items:center;justify-content:center;border:0;border-radius:8px;background:transparent;color:var(--slate,#8A8F99);cursor:pointer;transition:background .15s,color .15s;z-index:2;}' +
      '.pts-host .pts-fold:hover{background:rgba(12,14,19,.06);color:var(--ink,#0C0E13);}' +
      'html[data-theme="dark"] .pts-host .pts-fold:hover{background:rgba(255,255,255,.08);color:#fff;}' +
      '.pts-host .pts-fold:focus-visible{outline:2px solid #3730B3;outline-offset:2px;}' +
      '.pts-host .pts-fold .pts-fold-arrow{transition:transform .2s ease;transform-origin:15px 12px;}' +
      'html.pts-folded .pts-host .pts-fold .pts-fold-arrow{transform:scaleX(-1);}' +
      'body.pts-phone .pts-host .pts-fold{display:none !important;}' +
      '.pts-host.pts-anim{transition:width .22s cubic-bezier(.2,.7,.2,1),padding .22s cubic-bezier(.2,.7,.2,1) !important;}' +
      // the rail
      F + '{width:64px !important;min-width:64px !important;padding:18px 10px 14px !important;overflow-x:hidden;align-items:center;}' +
      F + ' .pts-brand{margin:0 0 6px !important;justify-content:center;}' +
      F + ' .pts-word,' + F + ' .pts-user-text,' + F + ' .pts-label,' + F + ' .pts-chev,' + F + ' .pts-theme,' + F + ' .pts-sub,' + F + ' .pts-grp-h{display:none !important;}' +
      F + ' .pts-fold{position:static;margin:4px 0 16px;}' +
      F + ' .pts-user{justify-content:center;padding:0 !important;margin:0 0 14px !important;background:none !important;border:0 !important;box-shadow:none !important;width:auto !important;}' +
      F + ' .seq-sidebar-nav{width:100%;align-items:center;}' +
      F + ' .seq-sidebar-link{justify-content:center;width:40px;height:38px;padding:0 !important;gap:0 !important;}' +
      F + ' .seq-sidebar-link .icon{margin:0 !important;}' +
      // only the section of the page you are on stays visible in the rail, below a thin line
      F + ' .pts-grp{display:none !important;}' +
      F + ' .pts-grp.pts-here{display:block !important;margin-top:10px;padding-top:10px;border-top:1px solid var(--border,rgba(12,14,19,.08));width:40px;}' +
      F + ' .pts-grp.pts-here .pts-grp-in{visibility:visible !important;align-items:center;gap:1px;}' +
      F + ' .pts-bottom{width:100%;display:flex;flex-direction:column;align-items:center;}';
    document.head.appendChild(fs);

    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'pts-fold'; btn.innerHTML = FOLD_IC;
    var brand = host.querySelector('.pts-brand');
    if (brand && brand.nextSibling) host.insertBefore(btn, brand.nextSibling); else host.appendChild(btn);
    var act = host.querySelector('.pts-grp .seq-sidebar-link.active');
    if (act) { var g = act.closest('.pts-grp'); if (g) g.classList.add('pts-here'); }

    function labelOf(a) { var l = a.querySelector('.pts-label'); return l ? l.textContent.trim() : ''; }
    function apply(on, animate) {
      if (animate) { host.classList.add('pts-anim'); setTimeout(function () { host.classList.remove('pts-anim'); }, 260); }
      root.classList.toggle('pts-folded', on);
      var tip = (on ? 'Expand menu' : 'Collapse menu') + ' (' + (mac ? '⌘' : 'Ctrl') + '+\\)';
      btn.setAttribute('aria-label', on ? 'Expand menu' : 'Collapse menu');
      btn.setAttribute('aria-expanded', on ? 'false' : 'true');
      btn.title = tip;
      [].forEach.call(host.querySelectorAll('.seq-sidebar-link'), function (a) {
        if (on) { var t = labelOf(a); if (t) a.setAttribute('title', t); } else a.removeAttribute('title');
      });
      var av = host.querySelector('.pts-user');
      if (av) { if (on) av.setAttribute('title', (document.getElementById('seqSidebarUserName') || {}).textContent || ''); else av.removeAttribute('title'); }
      try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
      try { window.dispatchEvent(new Event('resize')); } catch (e) {}
    }
    var start = false; try { start = localStorage.getItem(KEY) === '1'; } catch (e) {}
    apply(start, false);
    btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); apply(!root.classList.contains('pts-folded'), true); });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === '\\' || e.code === 'Backslash')) {
        if (document.body.classList.contains('pts-phone')) return;
        e.preventDefault(); apply(!root.classList.contains('pts-folded'), true);
      }
    });
  })();
  lockHref('navDashboard', 'boards.html');

  // ----- On a phone (and in the iPhone app): the side panel slides in from the left, and a tab bar sits at the bottom -----
  // Home, Lead boards, Tasks and Calendar are one tap away; "Menu" opens the full side panel. On a computer nothing changes.
  (function phoneNav(){
    var PHONE = '(max-width: 820px)';
    var cssP = '@media ' + PHONE + '{' +
      'html body .pts-host.pts-host,html body.pts-on-home aside.home-sidebar.pts-host{display:flex !important;position:fixed !important;top:0 !important;left:0 !important;bottom:0 !important;height:auto !important;' +
        'width:min(86vw,320px) !important;max-width:none !important;z-index:2147482000 !important;transform:translateX(-105%);transition:transform .32s cubic-bezier(.22,1,.36,1),box-shadow .32s ease;' +
        'padding:calc(18px + env(safe-area-inset-top)) 14px calc(16px + env(safe-area-inset-bottom)) !important;border-right:1px solid var(--border) !important;overscroll-behavior:contain;margin:0 !important;}' +
      'html body.pts-menu-open .pts-host.pts-host{transform:none;box-shadow:0 0 0 100vmax rgba(12,14,19,.32),24px 0 60px -20px rgba(12,14,19,.45);}' +
      'html body.pts-on-home .app{margin-left:0 !important;}' +
      // the page uses the full width (the panel no longer takes room next to it)
      'html body.pts-phone .seq-main,html body.pts-phone main,html body.pts-phone .main,html body.pts-phone .app-main{margin-left:0 !important;max-width:100% !important;}' +
      'html body.pts-phone{padding-bottom:calc(68px + env(safe-area-inset-bottom)) !important;}' +
      // the tab bar
      '#ptsTabs{position:fixed;left:0;right:0;bottom:0;z-index:2147481000;display:flex;align-items:stretch;justify-content:space-around;' +
        'height:calc(60px + env(safe-area-inset-bottom));padding:0 6px env(safe-area-inset-bottom);background:rgba(255,255,255,.96);' +
        '-webkit-backdrop-filter:saturate(1.6) blur(14px);backdrop-filter:saturate(1.6) blur(14px);border-top:1px solid rgba(12,14,19,.08);font-family:Inter,-apple-system,sans-serif;}' +
      '#ptsTabs a,#ptsTabs button{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-width:0;border:0;background:none;padding:6px 0 4px;' +
        'color:#8A8F99;text-decoration:none;font:500 10.5px/1 Inter,-apple-system,sans-serif;letter-spacing:.01em;-webkit-tap-highlight-color:transparent;cursor:pointer;}' +
      '#ptsTabs svg{width:23px;height:23px;}' +
      '#ptsTabs .on{color:#0C0E13;} #ptsTabs .on span{font-weight:600;}' +
      '#ptsTabs a:active svg,#ptsTabs button:active svg{transform:scale(.92);}' +
      'html[data-theme="dark"] #ptsTabs{background:rgba(20,21,24,.94);border-top-color:rgba(255,255,255,.08);}' +
      'html[data-theme="dark"] #ptsTabs .on{color:#EDEDEF;} html[data-theme="dark"] #ptsTabs a,html[data-theme="dark"] #ptsTabs button{color:#7C808A;}' +
      // things that sit at the bottom of the screen move up, above the tab bar
      'html body.pts-phone .toast-stack,html body.pts-phone #toastStack,html body.pts-phone .toast-container,html body.pts-phone #allView .bulk-bar,html body.pts-phone .bulk-bar,' +
      'html body.pts-phone .pt-pushask,html body.pts-phone #ptVerify,html body.pts-phone .chat-notify-stack{bottom:calc(76px + env(safe-area-inset-bottom)) !important;}' +
      'html body.pts-phone .pt-tip{max-width:calc(100vw - 24px);}' +
      // a close button inside the slide-in panel
      'html body.pts-phone .pts-host .pts-close{display:flex !important;position:absolute;top:calc(14px + env(safe-area-inset-top));right:12px;width:34px;height:34px;border:0;border-radius:10px;background:transparent;color:var(--slate,#5B606B);align-items:center;justify-content:center;cursor:pointer;}' +
      'html body.pts-phone .pts-host{position:fixed;}' +
      '}' +
      // page headers: title on its own line, buttons wrap underneath instead of running off the screen
      '@media ' + PHONE + '{' +
        'html body.pts-phone :is(.page-head,.dm-head,.cw-head,.ph,.acts,.page-header,.head-row,.header-row,.top-row,.toolbar,.page-actions,.head-actions){flex-wrap:wrap !important;row-gap:10px;}' +
        'html body.pts-phone :is(.dm-head,.cw-head,.page-head,.ph) > *{min-width:0;max-width:100%;}' +
        'html body.pts-phone :is(.dm-head,.cw-head) > :first-child{flex:1 1 100% !important;}' +
        'html body.pts-phone .page-head > :last-child,html body.pts-phone .ph > .acts{flex-wrap:wrap !important;}' +
        // the content writer: the list of posts above the chat, the chat full width
        'html body.pts-phone .cw-body{flex-direction:column !important;}' +
        'html body.pts-phone .cw-body > .cw-list{width:auto !important;max-width:none !important;max-height:34vh;overflow:auto;border-right:0 !important;border-bottom:1px solid var(--border);}' +
        'html body.pts-phone .cw-body > :not(.cw-list){min-width:0;flex:1 1 auto;}' +
        // wide tables scroll sideways inside their box instead of pushing the page
        'html body.pts-phone .seq-main table{display:block;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;}' +
        // dialogs fit the screen
        'html body.pts-phone :is(.modal,.modal-card,.modal-content,.dialog,.role-panel,.drawer){max-width:calc(100vw - 20px) !important;}' +
        'html body.pts-phone input,html body.pts-phone select,html body.pts-phone textarea{font-size:16px !important;}' +
        // the lead board: no empty gap under the title; closed side panels leave no shadow at the screen edge; the assistant button above the tab bar
        'html body.pts-phone .lx-head{flex-wrap:nowrap !important;height:auto !important;} html body.pts-phone .lx-head > .title-block{flex:0 0 auto !important;height:auto !important;}' +
        'html body.pts-phone :is(.drawer,.settings-panel,.notif-panel):not(.open){box-shadow:none !important;}' +
        'html body.pts-phone .alexandre-fab{bottom:calc(76px + env(safe-area-inset-bottom)) !important;}' +
        // lead rows: the name gets the full width, the stage sits under it
        'html body.pts-phone .lx-row{grid-template-columns:32px minmax(0,1fr) !important;row-gap:4px !important;padding:12px 14px 12px 10px !important;}' +
        'html body.pts-phone .lx-row > .lx-stage{grid-column:2;justify-self:start;margin-left:40px;}' +
        'html body.pts-phone .lx-row > .lx-stage select{padding-left:22px !important;}' +
        'html body.pts-phone .lx-row > .lx-stage .lx-stage-dot{left:8px;}' +
        'html body.pts-phone .alexandre-fab{width:50px !important;height:50px !important;left:auto !important;right:16px !important;}' +
        'html body.pts-phone #allView .toolbar :is(select,.lx-search){max-width:none !important;flex:1 1 100% !important;width:100% !important;}' +
        'html body.pts-menu-open :is(.alexandre-fab,.chat-notify-stack){visibility:hidden !important;}' +
        // the whole page scrolls on a phone (no screen-high boxes that scroll inside, which iPhone cuts off at the bottom)
        'html:has(body.pts-phone),html body.pts-phone{height:auto !important;overflow-y:auto !important;overflow-x:hidden !important;}' +
        'html body.pts-phone #appRoot{height:auto !important;min-height:100dvh;overflow:visible !important;}' +
        'html body.pts-phone #appRoot > .seq-main,html body.pts-phone #appRoot > main,html body.pts-phone #appRoot > #main{height:auto !important;min-height:0 !important;overflow:visible !important;}' +
        // the task list: the task and its status; owner, date, priority and lead are in the task itself
        'html body.pts-phone .tk-row,html body.pts-phone .tk-battery{grid-template-columns:6px 34px minmax(0,1fr) 116px !important;}' +
        'html body.pts-phone .tk-row > :nth-child(4),html body.pts-phone .tk-row > :nth-child(n+6),html body.pts-phone .tk-battery > :nth-child(n+4){display:none !important;}' +
        'html body.pts-phone .tk-table{overflow:hidden;}' +
        'html body.pts-phone .tm-grid{grid-template-columns:minmax(0,1fr) !important;} html body.pts-phone .tm-grid > *{min-width:0;}' +   /* iPhone zooms in on smaller text fields */
      '}' +
      '#ptsTabs{display:none;} @media ' + PHONE + '{#ptsTabs{display:flex;}}' +
      'html body .pts-host .pts-close{display:none !important;}' +
      '@media (min-width: 821px){html body .pts-host.pts-phone-only.pts-host{display:none !important;}}' +
      '@media (prefers-reduced-motion:reduce){html body .pts-host.pts-host{transition:none !important;}}';
    var stP = document.createElement('style'); stP.id = 'pts-phone'; stP.textContent = cssP; document.head.appendChild(stP);
    var ic = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
    var TABS = [
      ['home.html', 'Home', ic('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>'), /^(home)(\.html)?$/],
      ['boards.html', 'Leads', ic('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>'), /^(boards|dashboard|statistics|boards-trash)(\.html)?$/],
      ['tasks.html', 'Tasks', ic('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>'), /^(tasks|timer)(\.html)?$/],
      ['calendar.html', 'Calendar', ic('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'), /^calendar(\.html)?$/]
    ];
    var page = (location.pathname.split('/').pop() || 'home.html').toLowerCase();
    var bar = document.createElement('nav'); bar.id = 'ptsTabs'; bar.setAttribute('aria-label', 'Main');
    var onTab = false;
    bar.innerHTML = TABS.map(function (t) { var on = t[3].test(page); if (on) onTab = true;
      return '<a href="' + t[0] + '"' + (on ? ' class="on" aria-current="page"' : '') + '>' + t[2] + '<span>' + t[1] + '</span></a>'; }).join('') +
      '<button type="button" data-pts-menu' + (onTab ? '' : ' class="on"') + ' aria-label="Menu">' + ic('<path d="M4 7h16M4 12h16M4 17h16"/>') + '<span>Menu</span></button>';
    document.body.appendChild(bar);
    var close = document.createElement('button'); close.type = 'button'; close.className = 'pts-close'; close.setAttribute('aria-label', 'Close menu');
    close.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    host.appendChild(close);
    var mq = window.matchMedia(PHONE);
    // on a phone the panel lives directly in the page body, so nothing on the page can sit on top of it or squeeze it;
    // back on a wide screen it goes back to its own place
    var home0 = host.parentNode, next0 = host.nextSibling;
    function sync() {
      document.body.classList.toggle('pts-phone', mq.matches);
      if (mq.matches) { if (host.parentNode !== document.body) document.body.appendChild(host); }
      else { setOpen(false); if (host.parentNode !== home0 && home0) home0.insertBefore(host, next0 && next0.parentNode === home0 ? next0 : null); }
    }
    function setOpen(on) {
      document.body.classList.toggle('pts-menu-open', !!on);
      if (on) host.scrollTop = 0;
      try { document.documentElement.style.overflow = on ? 'hidden' : ''; } catch (e) {}
    }
    window.ptsMenu = {open: function () { setOpen(true); }, close: function () { setOpen(false); }};
    bar.querySelector('[data-pts-menu]').addEventListener('click', function () { setOpen(!document.body.classList.contains('pts-menu-open')); });
    close.addEventListener('click', function () { setOpen(false); });
    // tapping outside the panel, or a link in it, closes it
    document.addEventListener('click', function (e) {
      if (!document.body.classList.contains('pts-menu-open')) return;
      if (e.target.closest('[data-pts-menu]')) return;
      if (!e.target.closest('.pts-host')) { e.preventDefault(); e.stopPropagation(); setOpen(false); return; }
      if (e.target.closest('.pts-host a[href]')) setOpen(false);
    }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('pts-menu-open')) setOpen(false); });
    // a swipe to the left closes the panel
    var sx = null; host.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, {passive: true});
    host.addEventListener('touchend', function (e) { if (sx != null && e.changedTouches[0].clientX - sx < -60) setOpen(false); sx = null; }, {passive: true});
    if (mq.addEventListener) mq.addEventListener('change', sync); else if (mq.addListener) mq.addListener(sync);
    sync();
  })();

  // ----- Light / dark (Home has its own handler; the switch animation wraps both) -----
  function markTheme(){
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    var l = document.getElementById('themeLightBtn'), d = document.getElementById('themeDarkBtn');
    if(l) l.classList.toggle('active', !dark); if(d) d.classList.toggle('active', dark);
  }
  markTheme();
  new MutationObserver(markTheme).observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
  if(!isHome){
    function setTheme(t){ if(t === 'dark') document.documentElement.setAttribute('data-theme', 'dark'); else document.documentElement.removeAttribute('data-theme'); try{ localStorage.setItem('theme', t); }catch(e){} }
    document.getElementById('themeLightBtn').addEventListener('click', function(){ setTheme('light'); });
    document.getElementById('themeDarkBtn').addEventListener('click', function(){ setTheme('dark'); });
    // ----- Help menu and sign out (Home wires these itself) -----
    var ht = document.getElementById('helpMenuToggle'), hs = document.getElementById('helpSubmenu');
    ht.addEventListener('click', function(){ var open = !hs.classList.contains('open'); hs.classList.toggle('open', open); ht.setAttribute('aria-expanded', open); });
    document.getElementById('signOutItem').addEventListener('click', function(){
      if(window.firebase && firebase.apps && firebase.apps.length){ firebase.auth().signOut().then(function(){ location.href = 'home.html'; }); }
      else location.href = 'home.html';
    });
  } else {
    // Home's own code toggles the help menu with a class; keep the arrow in sync.
    var ht2 = document.getElementById('helpMenuToggle'), hs2 = document.getElementById('helpSubmenu');
    new MutationObserver(function(){ var open = hs2.classList.contains('open') || hs2.style.display === 'flex' || hs2.style.display === 'block'; if(open && !hs2.classList.contains('open')) hs2.classList.add('open'); if(ht2.getAttribute('aria-expanded') !== String(open)) ht2.setAttribute('aria-expanded', open); })
      .observe(hs2, {attributes: true, attributeFilter: ['class', 'style']});
  }

  // ----- Client processes: only for the owner -----
  (function ownerOnly(tries) {
    var fb = window.firebase, u = fb && fb.apps && fb.apps.length && fb.auth && fb.auth().currentUser;
    if (!u) { if ((tries || 0) < 40) setTimeout(function () { ownerOnly((tries || 0) + 1); }, 250); return; }
    var mine = OWNER_EMAILS.indexOf(String(u.email || '').toLowerCase()) >= 0;
    try { localStorage.setItem('ptOwner', mine ? '1' : '0'); } catch (e) {}
    [].forEach.call(document.querySelectorAll('[data-owner-only]'), function (a) { a.style.display = mine ? '' : 'none'; });
    function offer(on) {
      try { localStorage.setItem('ptOfferDoc', on ? '1' : '0'); } catch (e) {}
      [].forEach.call(document.querySelectorAll('[data-offerdoc-only]'), function (a) { a.style.display = on ? '' : 'none'; });
      var lb = document.getElementById('ptsClientsLabel'); if (lb) lb.style.display = (mine || on) ? '' : 'none';
    }
    if (mine) offer(true);
    else if (fb.firestore) fb.firestore().doc('offerDocAccess/' + u.uid).get()
      .then(function (d) { offer(!!(d.exists && d.data().client === true)); })
      .catch(function () { offer(false); });
    else offer(OFFER_SEEN);
  })(0);

  // ----- Your name, photo and role (the same on every page) -----
  // Shown at once from the last visit (remembered in this browser), then refreshed from your profile. It keeps
  // trying until Firebase is ready (some pages set it up later), and falls back to your sign-in name and email.
  var ME_KEY = 'ptMeCard';
  function paintUser(name, photo, sub){
    var n = document.getElementById('seqSidebarUserName'), av = document.getElementById('seqSidebarAvatar'), s = document.getElementById('ptsUserSub');
    if(n) n.textContent = name || 'You';
    if(s) s.textContent = sub || '';
    if(av){
      if(photo){ av.innerHTML = ''; var img = document.createElement('img'); img.src = photo; img.alt = ''; img.onerror = function(){ av.textContent = initials(name); }; av.appendChild(img); }
      else av.textContent = initials(name);
    }
  }
  function initials(name){ var w = String(name || '').trim().split(/\s+/); return (((w[0] || '?')[0] || '?') + (w[1] ? w[1][0] : '')).toUpperCase(); }
  try { var cached = JSON.parse(localStorage.getItem(ME_KEY) || 'null'); if(cached && cached.name) paintUser(cached.name, cached.photo, cached.sub); } catch(e){}
  var userHooked = false;
  function fillUser(){
    if(userHooked) return true;
    if(!window.firebase || !firebase.apps || !firebase.apps.length) return false;
    userHooked = true;
    firebase.auth().onAuthStateChanged(function(u){
      if(!u) return;
      // someone else signed in on this browser: their sign-in name first, until their profile arrives
      try { var c = JSON.parse(localStorage.getItem(ME_KEY) || 'null'); if(!c || c.uid !== u.uid) paintUser(u.displayName || u.email || 'You', u.photoURL || '', u.email || ''); } catch(e){}
      firebase.firestore().doc('userDirectory/' + u.uid).get().then(function(d){
        var ws = d.exists && d.data().workspaceId; if(!ws) return null;
        return firebase.firestore().doc('workspaces/' + ws + '/members/' + u.uid).get();
      }).then(function(m){
        var data = (m && m.exists) ? m.data() : {};
        var name = data.name || u.displayName || u.email || 'You';
        var photo = data.photoURL || data.linkedinPhotoURL || u.photoURL || '';
        var role0 = data.jobTitle || data.role || '', sub = [role0, data.company || ''].filter(Boolean).join(' · ') || u.email || '';
        if (sub.length > 26 && role0 && data.company) sub = role0.length <= 26 ? role0 : data.company;   // never cut off halfway
        paintUser(name, photo, sub);
        try { localStorage.setItem(ME_KEY, JSON.stringify({uid: u.uid, name: name, photo: photo, sub: sub})); } catch(e){}
      }).catch(function(){
        // the profile couldn't be read right now: the sign-in name and email rather than "?"
        var n = document.getElementById('seqSidebarUserName');
        if(!n || n.textContent === '…') paintUser(u.displayName || u.email || 'You', u.photoURL || '', u.email || '');
      });
    });
    return true;
  }
  if(!fillUser()){
    var tries = 0, timer = setInterval(function(){ if(fillUser() || ++tries > 80) clearInterval(timer); }, 250);   // up to 20 seconds
    window.addEventListener('load', fillUser);
  }
  // signing out forgets the remembered card
  document.addEventListener('click', function(e){ var t = e.target && e.target.closest && e.target.closest('#signOutItem'); if(t) try { localStorage.removeItem(ME_KEY); } catch(x){} }, true);
})();

/* ---------------------------------------------------------------------------
   Halloween mode: decorations on every tracker page (this file is on all of them).
   A cobweb in the top-right corner, a spider on its thread (click it and it scurries up),
   bats now and then, a ghost peeking from the bottom, a pumpkin on the logo and a
   "Happy Halloween" greeting in the menu. Nothing blocks clicks (only the spider is
   clickable); only light animations; nothing moves for people who turned animations off.
   On by default during the season (October 1 – November 2), off afterwards by itself.
   Settings → "Halloween decorations" turns it off (localStorage ptHalloween = 'off').
   --------------------------------------------------------------------------- */
(function () {
  var KEY = 'ptHalloween';
  function inSeason() { var d = new Date(), m = d.getMonth(); return m === 9 || (m === 10 && d.getDate() <= 2); }
  function wanted() { var v = null; try { v = localStorage.getItem(KEY); } catch (e) { /* ignore */ } return v !== 'off'; }
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var layer = null, timers = [];

  var CSS = [
    '#ptHalloween{position:fixed;inset:0;pointer-events:none;z-index:30;overflow:hidden;--web:rgba(70,62,90,.28);--web2:rgba(70,62,90,.16);--critter:#2B2233;}',
    'html[data-theme="dark"] #ptHalloween{--web:rgba(235,225,255,.22);--web2:rgba(235,225,255,.12);--critter:#D9CCF0;}',
    '#ptHalloween .hw-spider svg,#ptHalloween .hw-bat svg{color:var(--critter);}',
    '#ptHalloween .hw-glow{position:absolute;left:0;right:0;top:0;height:160px;background:radial-gradient(60% 120% at 30% 0%,rgba(255,138,30,.10),transparent 70%),radial-gradient(50% 120% at 80% 0%,rgba(140,70,220,.10),transparent 70%);}',
    'html[data-theme="dark"] #ptHalloween .hw-glow{background:radial-gradient(60% 120% at 30% 0%,rgba(255,138,30,.16),transparent 70%),radial-gradient(50% 120% at 80% 0%,rgba(160,90,255,.16),transparent 70%);}',
    '#ptHalloween .hw-web{position:absolute;width:190px;height:190px;color:var(--web);}',
    '#ptHalloween .hw-web.tr{top:0;right:0;}',
    '#ptHalloween .hw-spider{position:absolute;top:0;right:4px;width:30px;transform-origin:50% 0;animation:hwSwing 5.5s ease-in-out infinite;transition:transform 1.4s cubic-bezier(.5,0,.3,1);}',
    '#ptHalloween .hw-spider .thread{display:block;margin:0 auto;width:1px;height:150px;background:var(--web);transition:height 1.2s cubic-bezier(.5,0,.3,1);}',
    '#ptHalloween .hw-spider svg{display:block;width:30px;height:30px;pointer-events:auto;cursor:pointer;margin-top:-2px;}',
    '#ptHalloween .hw-spider.up .thread{height:0;}',
    '#ptHalloween .hw-spider.up{animation:none;}',
    '@keyframes hwSwing{0%,100%{transform:rotate(-4deg);}50%{transform:rotate(4deg);}}',
    '#ptHalloween .hw-bat{position:absolute;left:0;top:0;width:46px;height:24px;will-change:transform;}',
    '#ptHalloween .hw-bat svg{width:100%;height:100%;animation:hwFlap .22s ease-in-out infinite alternate;transform-origin:50% 60%;}',
    '@keyframes hwFlap{from{transform:scaleY(1);}to{transform:scaleY(.45);}}',
    '#ptHalloween .hw-ghost{position:absolute;bottom:-90px;width:64px;height:84px;will-change:transform;opacity:.92;}',
    '.pts-host.pt-hw .pts-logo{overflow:visible;position:relative;} .pts-host.pt-hw .pts-logo img{border-radius:10px;}',
    'html.pt-hw-pk .pts-host.pt-hw .pts-logo::after{content:"\\1F383";position:absolute;right:-9px;bottom:-7px;font-size:17px;line-height:1;filter:drop-shadow(0 1px 2px rgba(0,0,0,.25));}',
    '.pt-hw-greet{margin:10px 6px 6px;padding:9px 12px;border-radius:12px;font-size:12.5px;font-weight:600;color:#9A4A06;background:linear-gradient(135deg,rgba(255,150,40,.16),rgba(150,80,230,.12));display:flex;align-items:center;gap:8px;}',
    'html[data-theme="dark"] .pt-hw-greet{color:#FFC27A;background:linear-gradient(135deg,rgba(255,150,40,.16),rgba(150,80,230,.18));}',
    // ---- the side panel in Halloween colours ----
    '.pts-host.pt-hw{background:radial-gradient(120% 34% at 0% 0%,rgba(255,138,30,.13),transparent 70%),radial-gradient(120% 30% at 100% 100%,rgba(140,70,220,.13),transparent 70%),var(--panel);border-right-color:rgba(255,138,30,.28);}',
    '.pts-host.pt-hw .seq-sidebar-label{color:#C2540A;}',
    'html[data-theme="dark"] .pts-host.pt-hw .seq-sidebar-label{color:#FFA552;}',
    '.pts-host.pt-hw .seq-sidebar-link:hover{background:rgba(255,138,30,.09);color:#8A3A05;}',
    'html[data-theme="dark"] .pts-host.pt-hw .seq-sidebar-link:hover{color:#FFC27A;}',
    '.pts-host.pt-hw .seq-sidebar-link.active{background:linear-gradient(90deg,rgba(255,138,30,.18),rgba(140,70,220,.07));color:#B24C06;box-shadow:inset 3px 0 0 #FF8A1E;}',
    'html[data-theme="dark"] .pts-host.pt-hw .seq-sidebar-link.active{color:#FFB25E;background:linear-gradient(90deg,rgba(255,138,30,.2),rgba(160,90,255,.1));}',
    '.pts-host.pt-hw .seq-sidebar-link.active .icon{color:#FF7A1A;}',
    '.pts-host.pt-hw .pts-user{background:linear-gradient(var(--panel-alt,var(--pts-soft)),var(--panel-alt,var(--pts-soft))) padding-box,linear-gradient(135deg,#FF8A1E,#9A4FE0) border-box;border:1px solid transparent;}',
    '.pts-host.pt-hw .pt-li-badge,html.pt-hw-on .pt-li-badge{background:linear-gradient(135deg,#FF8A1E,#E2580B) !important;box-shadow:0 0 0 2px var(--panel,#fff),0 0 10px rgba(255,122,26,.55) !important;}',
    '.pts-host.pt-hw .pts-theme .theme-toggle-btn.active{color:#B24C06;box-shadow:0 1px 2px rgba(16,24,40,.08),inset 0 -2px 0 #FF8A1E;}',
    'html[data-theme="dark"] .pts-host.pt-hw .pts-theme .theme-toggle-btn.active{color:#FFB25E;}',
    '.pt-hw-greet{margin:10px 6px 6px;padding:11px 12px;border-radius:14px;background:linear-gradient(135deg,#2B1646,#4A1F6B) !important;color:#FFC27A !important;display:flex;align-items:center;gap:9px;box-shadow:0 8px 20px -12px rgba(74,31,107,.8),inset 0 0 0 1px rgba(255,160,70,.25);font-weight:700;}',
    '.pt-hw-greet .pk{font-size:18px;line-height:1;animation:hwCandle 2.4s infinite;filter:drop-shadow(0 0 6px rgba(255,150,40,.7));}',
    '.pt-hw-greet b{display:block;font:700 12.5px Inter,sans-serif;} .pt-hw-greet small{display:block;font:500 11px Inter,sans-serif;color:#D9CCF0;margin-top:1px;}',
    '@keyframes hwCandle{0%,100%{opacity:1;}45%{opacity:.78;}50%{opacity:1;}72%{opacity:.86;}}',
    // ---- across the page: orange text selection, and a string of lights along the top ----
    'html.pt-hw-on ::selection{background:rgba(255,138,30,.3);}',
    // pages with their own logo at the top (Account, Billing): the pumpkin on that logo too
    'html.pt-hw-on .logo-badge{position:relative;overflow:visible;}',
    'html.pt-hw-on.pt-hw-pk .logo-badge::after{content:"\\1F383";position:absolute;right:-9px;bottom:-7px;font-size:17px;line-height:1;filter:drop-shadow(0 1px 2px rgba(0,0,0,.25));pointer-events:none;}',
    '#ptHalloween .hw-lights{position:absolute;top:0;right:0;height:52px;}',
    '#ptHalloween .hw-lights svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;}',
    '#ptHalloween .hw-bulb{position:absolute;width:10px;height:16px;margin-left:-5px;border-radius:50% 50% 45% 45%;will-change:opacity;animation:hwTwinkle 3.2s ease-in-out infinite;}',
    '#ptHalloween .hw-bulb::before{content:"";position:absolute;left:2px;top:-4px;width:6px;height:5px;border-radius:2px;background:#3A3346;}',
    '#ptHalloween .hw-bulb.o{background:radial-gradient(circle at 40% 35%,#FFE0A8,#FF8A1E 60%);box-shadow:0 0 10px 3px rgba(255,138,30,.55);}',
    '#ptHalloween .hw-bulb.p{background:radial-gradient(circle at 40% 35%,#EBD6FF,#A35CF0 60%);box-shadow:0 0 10px 3px rgba(163,92,240,.5);}',
    '#ptHalloween .hw-bulb.g{background:radial-gradient(circle at 40% 35%,#E6FFC9,#6CCB3B 60%);box-shadow:0 0 10px 3px rgba(108,203,59,.45);}',
    '@keyframes hwTwinkle{0%,100%{opacity:1;}50%{opacity:.45;}}',
    '@media (prefers-reduced-motion: reduce){#ptHalloween *,.pt-hw-greet .pk{animation:none !important;transition:none !important;}}'
  ].join('\n');

  var WEB = '<svg viewBox="0 0 200 200" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M200 0 L60 0 M200 0 L0 60 M200 0 L60 200 M200 0 L130 200 M200 0 L0 140 M200 0 L200 140"/>' +
    '<path d="M168 0 Q170 18 200 22 M130 0 Q140 40 200 50 M96 0 Q112 64 200 82 M64 0 Q86 94 200 116 M34 6 Q64 124 200 150" stroke-width="1"/></svg>';
  var SPIDER = '<svg viewBox="0 0 40 40"><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M14 18 L4 10 M14 21 L2 21 M14 24 L4 32 M15 27 L9 37 M26 18 L36 10 M26 21 L38 21 M26 24 L36 32 M25 27 L31 37"/></g>' +
    '<ellipse cx="20" cy="23" rx="8" ry="9" fill="currentColor"/><circle cx="20" cy="13" r="5.5" fill="currentColor"/><circle cx="18" cy="12.5" r="1.4" fill="#FF8A1E"/><circle cx="22" cy="12.5" r="1.4" fill="#FF8A1E"/></svg>';
  var BAT = '<svg viewBox="0 0 64 32"><path fill="currentColor" d="M32 10c2-3 5-3 6-1 4-4 10-6 16-5-4 2-6 6-5 10-3-2-7-1-9 2-2-2-5-2-6 0-1-2-4-2-6 0-2-3-6-4-9-2 1-4-1-8-5-10 6-1 12 1 16 5 1-2 4-2 6 1z"/><circle cx="29.5" cy="12" r="1" fill="#FF8A1E"/><circle cx="34.5" cy="12" r="1" fill="#FF8A1E"/></svg>';
  var GHOST = '<svg viewBox="0 0 64 84"><path fill="#FFFFFF" stroke="rgba(60,50,80,.18)" stroke-width="1.5" d="M32 3C16 3 6 15 6 31v44l8-6 8 7 10-8 10 8 8-7 8 6V31C58 15 48 3 32 3z"/>' +
    '<ellipse cx="24" cy="32" rx="4" ry="5.5" fill="#2B2233"/><ellipse cx="40" cy="32" rx="4" ry="5.5" fill="#2B2233"/><ellipse cx="32" cy="46" rx="4" ry="3" fill="#2B2233" opacity=".8"/></svg>';

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }

  // bats and the ghost come by at most once every 20 minutes (remembered across pages, so moving
  // around the app doesn't restart the clock); the first ones a few minutes after you start
  var HW_EVERY = 20 * 60 * 1000;
  function hwDue(k) {
    var now = Date.now(), last = 0;
    try { last = Number(localStorage.getItem('ptHwLast_' + k)) || 0; } catch (e) { return false; }
    if (!last) { try { localStorage.setItem('ptHwLast_' + k, String(now - HW_EVERY + (k === 'bats' ? 3 : 8) * 60000)); } catch (e) {} return false; }
    return now - last >= HW_EVERY;
  }
  function hwDone(k) { try { localStorage.setItem('ptHwLast_' + k, String(Date.now())); } catch (e) {} }
  function bats() {
    if (!layer || reduced || document.hidden) return later(bats, 20000);
    if (!hwDue('bats')) return later(bats, 30000);
    var n = 2 + Math.floor(Math.random() * 2), W = innerWidth, H = innerHeight;
    for (var i = 0; i < n; i++) (function (i) {
      var b = document.createElement('div'); b.className = 'hw-bat'; b.innerHTML = BAT; layer.appendChild(b);
      var y = 60 + Math.random() * H * 0.35, ltr = Math.random() < 0.5, dur = 6500 + Math.random() * 2500, s = 0.7 + Math.random() * 0.5;
      var x0 = ltr ? -80 : W + 80, x1 = ltr ? W + 80 : -80;
      var a = b.animate([
        {transform: 'translate3d(' + x0 + 'px,' + y + 'px,0) scale(' + (ltr ? s : -s) + ',' + s + ')'},
        {transform: 'translate3d(' + (x0 + (x1 - x0) * 0.35) + 'px,' + (y - 50) + 'px,0) scale(' + (ltr ? s : -s) + ',' + s + ')', offset: 0.35},
        {transform: 'translate3d(' + (x0 + (x1 - x0) * 0.7) + 'px,' + (y + 30) + 'px,0) scale(' + (ltr ? s : -s) + ',' + s + ')', offset: 0.7},
        {transform: 'translate3d(' + x1 + 'px,' + (y - 20) + 'px,0) scale(' + (ltr ? s : -s) + ',' + s + ')'}
      ], {duration: dur, delay: i * 450, easing: 'ease-in-out'});
      a.onfinish = function () { b.remove(); };
    })(i);
    hwDone('bats'); later(bats, 30000);
  }
  function ghost() {
    if (!layer || reduced || document.hidden) return later(ghost, 30000);
    if (!hwDue('ghost')) return later(ghost, 30000);
    var g = document.createElement('div'); g.className = 'hw-ghost'; g.innerHTML = GHOST;
    g.style.left = (260 + Math.random() * Math.max(100, innerWidth - 380)) + 'px'; layer.appendChild(g);
    var a = g.animate([{transform: 'translate3d(0,0,0)'}, {transform: 'translate3d(0,-78px,0) rotate(-6deg)', offset: 0.3}, {transform: 'translate3d(0,-70px,0) rotate(5deg)', offset: 0.65}, {transform: 'translate3d(0,0,0)'}],
      {duration: 4200, easing: 'ease-in-out'});
    a.onfinish = function () { g.remove(); };
    hwDone('ghost'); later(ghost, 30000);
  }
  // a string of lights hanging along the top of the page (not over the side panel)
  function lights() {
    if (!layer) return;
    var old = layer.querySelector('.hw-lights'); if (old) old.remove();
    var side = document.querySelector('.pts-host'), left = side ? Math.round(side.getBoundingClientRect().right) : 0;
    var W = Math.max(200, innerWidth - left - 6), n = Math.max(4, Math.round(W / 130)), seg = W / n, colours = ['o', 'p', 'o', 'g'];
    var path = 'M0 6', bulbs = '';
    for (var i = 0; i < n; i++) {
      var x0 = i * seg, x1 = x0 + seg, sag = 18 + (i % 2) * 6;
      path += ' Q' + (x0 + seg / 2).toFixed(1) + ' ' + (6 + sag * 2) + ' ' + x1.toFixed(1) + ' 6';
      bulbs += '<i class="hw-bulb ' + colours[i % 4] + '" style="left:' + (x0 + seg / 2).toFixed(1) + 'px;top:' + (6 + sag - 1) + 'px;animation-delay:-' + ((i * 0.7) % 3.2).toFixed(1) + 's"></i>';
    }
    var box = document.createElement('div'); box.className = 'hw-lights'; box.style.left = left + 'px';
    box.innerHTML = '<svg aria-hidden="true"><path d="' + path + '" fill="none" stroke="#3A3346" stroke-width="1.6" opacity=".55"/></svg>' + bulbs;
    layer.insertBefore(box, layer.firstChild.nextSibling);
  }
  var lightsTimer = null;
  window.addEventListener('resize', function () { clearTimeout(lightsTimer); lightsTimer = setTimeout(lights, 200); });
  function on() {
    if (layer) return;
    document.documentElement.classList.add('pt-hw-on');
    if (!document.getElementById('ptHalloweenCss')) { var st = document.createElement('style'); st.id = 'ptHalloweenCss'; st.textContent = CSS; document.head.appendChild(st); }
    layer = document.createElement('div'); layer.id = 'ptHalloween'; layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div class="hw-glow"></div><div class="hw-web tr">' + WEB + '</div>' +
      '<div class="hw-spider"><span class="thread"></span>' + SPIDER + '</div>';
    document.body.appendChild(layer);
    var sp = layer.querySelector('.hw-spider');
    sp.querySelector('svg').addEventListener('click', function () {        // the spider scurries up, and comes back later
      if (sp.classList.contains('up')) return;
      sp.classList.add('up'); later(function () { sp.classList.remove('up'); }, 14000);
    });
    var host = document.querySelector('.pts-host');
    if (host) {
      host.classList.add('pt-hw');
      if (!host.querySelector('.pt-hw-greet')) {
        var greet = document.createElement('div'); greet.className = 'pt-hw-greet'; greet.innerHTML = '<span class="pk">\uD83C\uDF83</span><span><b>Happy Halloween</b><small>Spooky season is here \uD83E\uDD87</small></span>';
        var bottom = host.querySelector('.pts-bottom'); if (bottom) host.insertBefore(greet, bottom); else host.appendChild(greet);
      }
    }
    lights();
    later(bats, 4000); later(ghost, 15000);
  }
  function off() {
    document.documentElement.classList.remove('pt-hw-on');
    timers.forEach(clearTimeout); timers = [];
    if (layer) { layer.remove(); layer = null; }
    var host = document.querySelector('.pts-host'); if (host) { host.classList.remove('pt-hw'); var g = host.querySelector('.pt-hw-greet'); if (g) g.remove(); }
  }
  function apply() { if (inSeason() && wanted()) on(); else off(); }
  // the switch in Settings (and other open tabs follow along)
  window.ptHalloween = {
    isOn: function () { return wanted(); }, inSeason: inSeason,
    set: function (v) { try { localStorage.setItem(KEY, v ? 'on' : 'off'); } catch (e) { /* ignore */ } apply(); }
  };
  window.addEventListener('storage', function (e) { if (e.key === KEY) apply(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(apply, 50); }); else setTimeout(apply, 50);
})();

/* ---------------------------------------------------------------------------
   Halloween surprise: once per person, the first time they close the "Welcome back"
   screen during the season (home.html sends 'pt-welcome-dismissed').
   1. A Halloween night falls: thunder and lightning, a big jack-o'-lantern rises with an
      organ chord, and a swarm of bats bursts out with an eerie glide.
   2. A pop-up explains the new Halloween theme and how to turn it off, while ghosts float,
      bats circle, fog rolls and spooky music-box music plays (🔊 to mute; it stops on close).
   All sound is made in the browser (no files). Seen: localStorage ptHwIntroSeen.
   --------------------------------------------------------------------------- */
(function () {
  var SEEN = 'ptHwIntroSeen';
  var HERE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^\/?#]*([?#].*)?$/, '') : '';
  var LAUGH_FILE = HERE + 'halloween-laugh.mp3';      // the pumpkin's laugh (a recording, next to sidebar.js)
  var LAUGH_BEATS = [0.3, 0.56, 0.7, 0.82, 0.96, 1.1, 1.24, 1.36, 1.52, 1.66, 1.8], LAUGH_LEN = 2.1;   // where the HAs are in it
  function inSeason() { var d = new Date(), m = d.getMonth(); return m === 9 || (m === 10 && d.getDate() <= 2); }
  function decoOn() { try { return localStorage.getItem('ptHalloween') !== 'off'; } catch (e) { return true; } }
  // "seen" is remembered per account (not per browser): a new account always gets the surprise once,
  // also in a browser where someone else already saw it
  function uid() { try { var u = window.firebase && firebase.auth && firebase.auth().currentUser; return u ? u.uid : ''; } catch (e) { return ''; } }
  function seenKey() { var id = uid(); return id ? SEEN + ':' + id : SEEN; }
  function seen() { try { return localStorage.getItem(seenKey()) === '1'; } catch (e) { return true; } }
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- sound ----------
  var ac = null, master = null, musicTimer = null, musicOn = true, droneNodes = [];
  function audio() {
    if (!ac) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C();
      var lim = ac.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12; lim.connect(ac.destination);
      master = ac.createGain(); master.gain.value = 0.9; master.connect(lim);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function noise(len) { var b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  function thunder(t, vol, dest) {
    var src = ac.createBufferSource(); src.buffer = noise(2.6);
    var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, t); lp.frequency.exponentialRampToValueAtTime(120, t + 2.4);
    var v = vol || 0.55, g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.04); g.gain.exponentialRampToValueAtTime(v * 0.22, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
    src.connect(lp); lp.connect(g); g.connect(dest || master); src.start(t); src.stop(t + 2.6);
  }
  function organ(t, notes, len, vol) {
    var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400;
    var g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.35); g.gain.setValueAtTime(vol, t + len - 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    lp.connect(g); g.connect(master);
    notes.forEach(function (f) { [1, 2, 0.5].forEach(function (m, k) { var o = ac.createOscillator(), og = ac.createGain(); o.type = k ? 'sine' : 'sawtooth'; o.frequency.value = f * m; og.gain.value = [0.16, 0.08, 0.1][k]; o.connect(og); og.connect(lp); o.start(t); o.stop(t + len + 0.05); }); });
  }
  function ghostGlide(t) {                 // an eerie theremin-like glide, with vibrato
    var o = ac.createOscillator(), v = ac.createOscillator(), vg = ac.createGain(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(330, t + 1.6); o.frequency.exponentialRampToValueAtTime(520, t + 2.4);
    v.frequency.value = 6; vg.gain.value = 14; v.connect(vg); vg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.11, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.5);
    o.connect(g); g.connect(master); o.start(t); v.start(t); o.stop(t + 2.6); v.stop(t + 2.6);
  }
  // ---------- the music: a little Halloween waltz in D minor ("Danse Macabre" style) ----------
  // 16 bars of 3/4 that loop (~19 s): a theme (A) and a higher, darker answer (B).
  // Celesta melody with an echo, plucked bass on beat 1, soft chords on 2 and 3, a ghostly choir in B,
  // timpani and church bells at the start of each part, all through a big hollow reverb.
  var musicBus = null;
  var NOTE = {C: -9, 'C#': -8, Db: -8, D: -7, 'D#': -6, Eb: -6, E: -5, F: -4, 'F#': -3, Gb: -3, G: -2, 'G#': -1, Ab: -1, A: 0, 'A#': 1, Bb: 1, B: 2};
  function hz(n) { var m = /^([A-G][b#]?)(\d)$/.exec(n); return 440 * Math.pow(2, (NOTE[m[1]] + (Number(m[2]) - 4) * 12) / 12); }
  var CH = {Dm: ['D2', ['D4', 'F4', 'A4']], Gm: ['G2', ['G3', 'Bb3', 'D4']], A7: ['A1', ['A3', 'C#4', 'E4', 'G4']], Bb: ['Bb1', ['Bb3', 'D4', 'F4']],
            C: ['C2', ['C4', 'E4', 'G4']], A: ['A1', ['A3', 'C#4', 'E4']], DmF: ['F2', ['D4', 'F4', 'A4']], Edim: ['E2', ['E4', 'G4', 'Bb4']]};
  var BARS = ['Dm', 'Dm', 'Gm', 'A7', 'Dm', 'Bb', 'Gm', 'A7',  'Dm', 'C', 'Bb', 'A', 'Gm', 'DmF', 'Edim', 'A7'];
  var MELODY = [ // [note, beats]
    ['A4', 1], ['D5', 1], ['F5', 1],   ['E5', 1.5], ['D5', .5], ['C#5', 1],   ['D5', 1], ['G4', 1], ['Bb4', 1],   ['A4', 2], ['E5', 1],
    ['F5', 1], ['E5', .5], ['F5', .5], ['A5', 1],   ['G5', 1.5], ['F5', .5], ['D5', 1],   ['E5', 1], ['Bb4', 1], ['C#5', 1],   ['C#5', 1.5], ['E5', .5], ['A5', 1],
    ['D6', 1.5], ['C#6', .5], ['D6', 1],   ['E6', 1], ['C6', 1], ['G5', 1],   ['D6', 1.5], ['C6', .5], ['Bb5', 1],   ['A5', 1], ['C#6', 1], ['E6', 1],
    ['G5', 1], ['Bb5', .5], ['A5', .5], ['G5', 1],   ['F5', 1], ['A5', 1], ['D6', 1],   ['G5', .5], ['F5', .5], ['E5', .5], ['D5', .5], ['C#5', 1],   ['D5', 3]];
  var BEAT = 0.4, LOOP = 48 * BEAT;
  function reverb(ctx, secs) {
    var len = ctx.sampleRate * secs, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var c = 0; c < 2; c++) { var d = buf.getChannelData(c); for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    var cv = ctx.createConvolver(); cv.buffer = buf; return cv;
  }
  function env(ctx, t, a, peak, dur, out) { var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(out); return g; }
  function osc(ctx, type, f, t, dur, out, detune) { var o = ctx.createOscillator(); o.type = type; o.frequency.value = f; if (detune) o.detune.value = detune; o.connect(out); o.start(t); o.stop(t + dur + 0.05); return o; }
  // the instruments; "out" is {dry, wet, echo}
  function celesta(ctx, out, t, f, dur) {
    var g = env(ctx, t, 0.006, 0.12, Math.max(0.9, dur + 0.7), out.dry); g.connect(out.echo); g.connect(out.wet);
    osc(ctx, 'sine', f, t, dur + 1, g); var h = ctx.createGain(); h.gain.value = 0.35; h.connect(g); osc(ctx, 'sine', f * 2, t, dur + 1, h, 4);
    var h3 = ctx.createGain(); h3.gain.value = 0.08; h3.connect(g); osc(ctx, 'triangle', f * 4.02, t, 0.4, h3);
  }
  function pluck(ctx, out, t, f) {
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(1400, t); lp.frequency.exponentialRampToValueAtTime(160, t + 0.4);
    var g = env(ctx, t, 0.005, 0.32, 0.75, out.dry); g.connect(out.wet); lp.connect(g);
    osc(ctx, 'triangle', f, t, 0.8, lp); osc(ctx, 'sawtooth', f * 2, t, 0.3, lp, -6);
  }
  function stab(ctx, out, t, freqs) {
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1200;
    var g = env(ctx, t, 0.008, 0.045, 0.32, out.dry); g.connect(out.wet); lp.connect(g);
    freqs.forEach(function (f) { osc(ctx, 'square', f, t, 0.33, lp); });
  }
  function choir(ctx, out, t, freqs, dur) {
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 2;
    var g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.5); g.gain.setValueAtTime(0.05, t + dur - 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.4);
    g.connect(out.wet); g.connect(out.dry); lp.connect(g);
    freqs.forEach(function (f) { [-9, 0, 8].forEach(function (d) { osc(ctx, 'sawtooth', f, t, dur + 0.5, lp, d); }); });
  }
  function timpani(ctx, out, t, f) {
    var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f * 1.6, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.12);
    var g = env(ctx, t, 0.004, 0.5, 1.6, out.dry); g.connect(out.wet); o.connect(g); o.start(t); o.stop(t + 1.7);
    var n = ctx.createBufferSource(), nb = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate), d = nb.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    n.buffer = nb; var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; var ng = env(ctx, t, 0.003, 0.2, 0.3, out.dry); n.connect(lp); lp.connect(ng); n.start(t);
  }
  function bell(ctx, out, t, f) {
    var g = env(ctx, t, 0.004, 0.07, 3.2, out.wet); g.connect(out.dry);
    [[1, 1], [2.76, 0.5], [5.4, 0.25], [8.93, 0.12], [0.5, 0.4]].forEach(function (p) { var h = ctx.createGain(); h.gain.value = p[1]; h.connect(g); osc(ctx, 'sine', f * p[0], t, 3.2, h); });
  }
  // schedules one round of the song from time t0; works for live playback and for rendering to a file
  function songRound(ctx, out, t0) {
    BARS.forEach(function (name, bar) {
      var t = t0 + bar * 3 * BEAT, c = CH[name], bass = hz(c[0]), chord = c[1].map(hz);
      pluck(ctx, out, t, bass); stab(ctx, out, t + BEAT, chord); stab(ctx, out, t + 2 * BEAT, chord);
      if (bar >= 8) choir(ctx, out, t, chord, 3 * BEAT);                          // the ghostly choir in part B
      if (bar === 0 || bar === 8) { timpani(ctx, out, t, hz(bar ? 'A1' : 'D2')); bell(ctx, out, t, hz(bar ? 'A5' : 'D5')); }
      if (bar === 15) { for (var r = 0; r < 6; r++) timpani(ctx, out, t + 2 * BEAT + r * BEAT / 6, hz('A1')); }   // a roll back into the theme
    });
    var t = t0; MELODY.forEach(function (n) { celesta(ctx, out, t, hz(n[0]), n[1] * BEAT); t += n[1] * BEAT; });
  }
  function songBus(ctx, dest) {
    var dry = ctx.createGain(); dry.gain.value = 0.9; dry.connect(dest);
    var rv = reverb(ctx, 3.2), wet = ctx.createGain(); wet.gain.value = 0.55; wet.connect(rv); rv.connect(dest);
    var dl = ctx.createDelay(1); dl.delayTime.value = BEAT * 0.75; var fb = ctx.createGain(); fb.gain.value = 0.32; var echo = ctx.createGain(); echo.gain.value = 0.35;
    echo.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(wet); dl.connect(dry);
    return {dry: dry, wet: wet, echo: echo};
  }
  function startMusic() {
    if (!audio()) return;
    musicBus = ac.createGain(); musicBus.gain.value = musicOn ? 1 : 0; musicBus.connect(master);
    var out = songBus(ac, musicBus), next = ac.currentTime + 0.25;
    function loop() { songRound(ac, out, next); next += LOOP; musicTimer = setTimeout(loop, (next - ac.currentTime - 1.2) * 1000); }
    loop();
  }
  // the drop: a riser, then a distorted 808 boom whose deep rumble stays under the laugh and slowly
  // fades away, stopping when the laughter stops ("until" = when the laugh ends)
  function bassDrop(t, until) {
    // the riser: noise sweeping up, getting louder
    var rs = ac.createBufferSource(); rs.buffer = noise(0.6);
    var hp = ac.createBiquadFilter(); hp.type = 'bandpass'; hp.Q.value = 1.2; hp.frequency.setValueAtTime(400, t); hp.frequency.exponentialRampToValueAtTime(6000, t + 0.5);
    var rg = ac.createGain(); rg.gain.setValueAtTime(0.0001, t); rg.gain.exponentialRampToValueAtTime(0.35, t + 0.48); rg.gain.exponentialRampToValueAtTime(0.0001, t + 0.56);
    rs.connect(hp); hp.connect(rg); rg.connect(master); rs.start(t); rs.stop(t + 0.6);
    var d = t + 0.5;                                   // the drop
    // squashed, so it hits hard without crackling
    var comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.knee.value = 6; comp.ratio.value = 8; comp.attack.value = 0.002; comp.release.value = 0.25; comp.connect(master);
    var shaper = ac.createWaveShaper(), curve = new Float32Array(1024);
    for (var i = 0; i < 1024; i++) { var x = i / 512 - 1; curve[i] = Math.tanh(x * 3.2); }          // "bass boosted": a warm distortion
    shaper.curve = curve; shaper.oversample = '4x';
    var tail = Math.max(d + 1.6, until || (d + 2.6));
    // after the hit only the deepest tones remain (below the voice), so the laugh stays clear
    var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(900, d); lp.frequency.exponentialRampToValueAtTime(240, d + 0.5);
    var bg = ac.createGain(); bg.gain.setValueAtTime(0.0001, d); bg.gain.exponentialRampToValueAtTime(0.9, d + 0.01); bg.gain.exponentialRampToValueAtTime(0.38, d + 0.3);
    bg.gain.exponentialRampToValueAtTime(0.2, d + 0.8); bg.gain.linearRampToValueAtTime(0.0001, tail);   // a long, slow fade, gone when the laugh ends
    shaper.connect(lp); lp.connect(bg); bg.connect(comp);
    var o = ac.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(150, d); o.frequency.exponentialRampToValueAtTime(48, d + 0.12); o.frequency.exponentialRampToValueAtTime(34, tail);
    o.connect(shaper); o.start(d); o.stop(tail + 0.05);
    var sub = ac.createOscillator(), sg = ac.createGain(); sub.type = 'sine'; sub.frequency.setValueAtTime(55, d);
    sub.frequency.exponentialRampToValueAtTime(28, tail);
    sg.gain.setValueAtTime(0.0001, d); sg.gain.exponentialRampToValueAtTime(0.7, d + 0.02); sg.gain.exponentialRampToValueAtTime(0.24, d + 0.5); sg.gain.linearRampToValueAtTime(0.0001, tail);
    sub.connect(sg); sg.connect(comp); sub.start(d); sub.stop(tail + 0.05);
    // the impact: a short, deep burst of noise
    var im = ac.createBufferSource(); im.buffer = noise(0.5); var il = ac.createBiquadFilter(); il.type = 'lowpass'; il.frequency.setValueAtTime(2400, d); il.frequency.exponentialRampToValueAtTime(180, d + 0.35);
    var ig = ac.createGain(); ig.gain.setValueAtTime(0.0001, d); ig.gain.exponentialRampToValueAtTime(0.5, d + 0.005); ig.gain.exponentialRampToValueAtTime(0.0001, d + 0.45);
    im.connect(il); il.connect(ig); ig.connect(comp); im.start(d); im.stop(d + 0.5);
    return d;
  }
  // ---------- the pumpkin's laugh: a recording (halloween-laugh.mp3), loaded when the surprise starts ----------
  var laughBuf = null, laughLoading = null, laughEl = null;
  function loadLaugh() {
    if (!laughEl) {                                    // a plain audio clip as a second way to play it
      laughEl = new Audio(LAUGH_FILE); laughEl.preload = 'auto'; laughEl.volume = 1;
      laughEl.addEventListener('error', function () { console.warn('Halloween laugh: the file couldn’t be loaded from ' + LAUGH_FILE + ' (is halloween-laugh.mp3 next to sidebar.js?)'); });
      try { laughEl.load(); } catch (e) {}
    }
    if (laughBuf || laughLoading || !ac) return laughLoading;
    laughLoading = fetch(LAUGH_FILE).then(function (r) { if (!r.ok) throw new Error('laugh ' + r.status); return r.arrayBuffer(); })
      .then(function (b) { return new Promise(function (res, rej) { ac.decodeAudioData(b, res, rej); }); })
      .then(function (buf) { laughBuf = buf; }).catch(function (e) { console.warn('Halloween laugh not loaded:', e); laughLoading = null; });
    return laughLoading;
  }
  function laugh(t) {
    if (!laughBuf) {                                   // not decoded (yet): play the plain audio clip instead
      if (laughEl) setTimeout(function () {
        try { laughEl.currentTime = 0; laughEl.volume = 1; laughEl.playbackRate = 1; } catch (e) {}
        var pr = laughEl.play(); if (pr && pr.catch) pr.catch(function (e) { console.warn('Halloween laugh couldn’t play:', e); });
        var t0 = performance.now(), fade = setInterval(function () {                  // fading into the distance
          var k = Math.min(1, Math.max(0, (performance.now() - t0 - 350) / ((LAUGH_LEN - 0.35) * 1000)));
          try { laughEl.volume = Math.max(0, Math.pow(1 - k, 2.2)); } catch (e) {}
          if (k >= 1) clearInterval(fade);
        }, 50);
      }, Math.max(0, (t - ac.currentTime) * 1000));
      return t + LAUGH_LEN;
    }
    // the laugh flies off into the distance with the pumpkin: quieter, more muffled, more echoey,
    // drifting left (towards the logo) and dropping slightly in pitch, like something speeding away
    var len = laughBuf.duration, away = t + 0.35, end = t + len / 0.93;
    var src = ac.createBufferSource(); src.buffer = laughBuf;
    src.playbackRate.setValueAtTime(1, t); src.playbackRate.linearRampToValueAtTime(0.93, end);
    var muffle = ac.createBiquadFilter(); muffle.type = 'lowpass'; muffle.Q.value = 0.5;
    muffle.frequency.setValueAtTime(14000, t); muffle.frequency.setValueAtTime(14000, away); muffle.frequency.exponentialRampToValueAtTime(700, end);
    var near = ac.createGain(); near.gain.setValueAtTime(0.9, t); near.gain.setValueAtTime(0.9, away); near.gain.exponentialRampToValueAtTime(0.03, end);
    var pan = ac.createStereoPanner ? ac.createStereoPanner() : null;
    if (pan) { pan.pan.setValueAtTime(0, t); pan.pan.setValueAtTime(0, away); pan.pan.linearRampToValueAtTime(-0.75, end); }
    // the echo of a far-off sound: it grows as the laugh moves away, then dies out softly
    var dl = ac.createDelay(1); dl.delayTime.value = 0.21; var fb = ac.createGain(); fb.gain.value = 0.38; var fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = 1800;
    var echo = ac.createGain(); echo.gain.setValueAtTime(0.0001, t); echo.gain.exponentialRampToValueAtTime(0.5, end - 0.2); echo.gain.exponentialRampToValueAtTime(0.0001, end + 0.9);
    src.connect(muffle); muffle.connect(near);
    var outNode = pan || master; if (pan) pan.connect(master);
    near.connect(outNode);
    muffle.connect(echo); echo.connect(dl); dl.connect(fl); fl.connect(fb); fb.connect(dl); fl.connect(outNode);
    src.start(t);
    return end + 0.9;
  }
  function stopMusic() {
    clearTimeout(musicTimer); musicTimer = null;
    if (musicBus && ac) { musicBus.gain.setTargetAtTime(0, ac.currentTime, 0.15); }
    setTimeout(function () { if (musicBus) { try { musicBus.disconnect(); } catch (e) {} musicBus = null; } }, 900);   // everything already planned goes silent with it
  }

  // ---------- the picture ----------
  var PUMPKIN = '<svg viewBox="0 0 220 200" aria-hidden="true"><defs><radialGradient id="hiP" cx="50%" cy="45%" r="60%"><stop offset="0" stop-color="#FFB347"/><stop offset=".6" stop-color="#F7801E"/><stop offset="1" stop-color="#C2530A"/></radialGradient>' +
    '<radialGradient id="hiG" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFF6B0"/><stop offset=".55" stop-color="#FFD23F"/><stop offset="1" stop-color="#FF9A1F"/></radialGradient></defs>' +
    '<path d="M104 30c-2-14 4-24 16-28 3 6-1 14-6 18-2 4-3 7-3 10z" fill="#3F7A2A"/>' +
    '<ellipse cx="62" cy="115" rx="52" ry="72" fill="url(#hiP)"/><ellipse cx="158" cy="115" rx="52" ry="72" fill="url(#hiP)"/><ellipse cx="110" cy="112" rx="58" ry="78" fill="url(#hiP)"/>' +
    '<path d="M110 36v150M74 44c-14 30-14 110 0 140M146 44c14 30 14 110 0 140" stroke="#C2530A" stroke-width="3" fill="none" opacity=".45"/>' +
    '<g class="hi-glow"><path d="M60 92l26-22 14 30z" fill="url(#hiG)"/><path d="M160 92l-26-22-14 30z" fill="url(#hiG)"/><path d="M103 118l7-14 7 14z" fill="url(#hiG)"/>' +
    '<path d="M52 136c20 26 96 26 116 0l-12 4-8 10-10-8-10 10-8-10-10 10-10-10-8 8-10-10z" fill="url(#hiG)"/></g></svg>';
  var BAT = '<svg viewBox="0 0 64 32"><path fill="#140C1C" d="M32 10c2-3 5-3 6-1 4-4 10-6 16-5-4 2-6 6-5 10-3-2-7-1-9 2-2-2-5-2-6 0-1-2-4-2-6 0-2-3-6-4-9-2 1-4-1-8-5-10 6-1 12 1 16 5 1-2 4-2 6 1z"/><circle cx="29.5" cy="12" r="1" fill="#FF8A1E"/><circle cx="34.5" cy="12" r="1" fill="#FF8A1E"/></svg>';
  var GHOST = '<svg viewBox="0 0 64 84"><path fill="#F4F1FF" d="M32 3C16 3 6 15 6 31v44l8-6 8 7 10-8 10 8 8-7 8 6V31C58 15 48 3 32 3z"/><ellipse cx="24" cy="32" rx="4" ry="5.5" fill="#2B2233"/><ellipse cx="40" cy="32" rx="4" ry="5.5" fill="#2B2233"/><ellipse cx="32" cy="46" rx="4" ry="3" fill="#2B2233" opacity=".8"/></svg>';
  var CSS = [
    '#hwIntro{position:fixed;inset:0;z-index:5000;overflow:hidden;font-family:Inter,system-ui,sans-serif;}',
    '#hwIntro .hi-night{position:absolute;inset:0;background:radial-gradient(120% 90% at 50% 20%,#3B1D5E 0%,#1A0E2E 55%,#0B0614 100%);opacity:0;transition:opacity .45s ease;}',
    '#hwIntro.on .hi-night{opacity:.97;}',
    '#hwIntro .hi-stars{position:absolute;inset:0;background-image:radial-gradient(1.5px 1.5px at 12% 18%,#fff8,transparent),radial-gradient(1px 1px at 28% 40%,#fff6,transparent),radial-gradient(1.5px 1.5px at 72% 12%,#fff9,transparent),radial-gradient(1px 1px at 86% 34%,#fff7,transparent),radial-gradient(1px 1px at 46% 8%,#fff8,transparent),radial-gradient(1.5px 1.5px at 60% 28%,#fff6,transparent);opacity:0;transition:opacity 1.2s ease .3s;}',
    '#hwIntro.on .hi-stars{opacity:1;}',
    '#hwIntro .hi-moon{position:absolute;right:9%;top:8%;width:120px;height:120px;border-radius:50%;background:radial-gradient(circle at 38% 38%,#FFF8D6,#F5D98A 60%,#D9B25E);box-shadow:0 0 60px 20px rgba(255,220,140,.25),0 0 140px 40px rgba(255,190,90,.12);opacity:0;transform:scale(.6);transition:opacity .8s ease .2s,transform 1.2s cubic-bezier(.2,.8,.2,1) .2s;}',
    '#hwIntro.on .hi-moon{opacity:1;transform:none;}',
    '#hwIntro .hi-flash{position:absolute;inset:0;background:#E9E2FF;opacity:0;pointer-events:none;}',
    '#hwIntro .hi-pumpkin{position:absolute;left:50%;top:50%;width:260px;margin-left:-130px;margin-top:-120px;will-change:transform;filter:drop-shadow(0 0 40px rgba(255,140,30,.55));}',
    '#hwIntro .hi-glow{animation:hiFlicker 1.6s infinite;} @keyframes hiFlicker{0%,100%{opacity:1;}42%{opacity:.82;}46%{opacity:1;}61%{opacity:.7;}66%{opacity:.96;}}',
    '#hwIntro .hi-bat{position:absolute;left:50%;top:50%;width:54px;height:28px;margin:-14px 0 0 -27px;will-change:transform;}',
    '#hwIntro .hi-bat svg{width:100%;height:100%;animation:hiFlap .18s ease-in-out infinite alternate;transform-origin:50% 60%;}',
    '@keyframes hiFlap{from{transform:scaleY(1);}to{transform:scaleY(.4);}}',
    '#hwIntro .hi-fog{position:absolute;left:-20%;right:-20%;bottom:-40px;height:220px;opacity:0;transition:opacity 1.4s ease;pointer-events:none;',
    '  background:radial-gradient(40% 60% at 20% 70%,rgba(200,190,255,.22),transparent 70%),radial-gradient(35% 55% at 60% 80%,rgba(200,190,255,.18),transparent 70%),radial-gradient(30% 50% at 90% 70%,rgba(200,190,255,.2),transparent 70%);animation:hiFog 14s ease-in-out infinite alternate;}',
    '#hwIntro.card .hi-fog{opacity:1;} @keyframes hiFog{from{transform:translateX(-6%);}to{transform:translateX(6%);}}',
    '#hwIntro .hi-ghost{position:absolute;width:70px;height:92px;opacity:0;will-change:transform;}',
    '#hwIntro .hi-card{position:absolute;left:50%;top:50%;width:min(520px,calc(100vw - 32px));transform:translate(-50%,-38%) scale(.92);opacity:0;padding:78px 30px 26px;border-radius:26px;text-align:center;color:#F5EEFF;',
    '  background:linear-gradient(180deg,rgba(43,22,70,.96),rgba(22,12,38,.97));border:1px solid rgba(255,160,70,.35);box-shadow:0 40px 100px -20px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.04) inset,0 0 80px -20px rgba(255,138,30,.35);transition:transform .6s cubic-bezier(.2,1.2,.3,1),opacity .4s ease;}',
    '#hwIntro.card .hi-card{opacity:1;transform:translate(-50%,-44%) scale(1);}',
    '#hwIntro .hi-card h2{margin:0 0 10px;font:800 26px/1.2 Sora,Inter,sans-serif;letter-spacing:-.02em;background:linear-gradient(90deg,#FFB347,#FF7A1A 40%,#C68BFF);-webkit-background-clip:text;background-clip:text;color:transparent;}',
    '#hwIntro .hi-card p{margin:0 auto 8px;max-width:420px;color:#D9CCF0;font-size:15px;line-height:1.6;} #hwIntro .hi-card p b{color:#FFC27A;}',
    '#hwIntro .hi-list{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:14px 0 20px;} #hwIntro .hi-list span{padding:6px 11px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);font-size:13px;color:#EDE4FF;}',
    '#hwIntro .hi-btns{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;}',
    '#hwIntro .hi-btn{height:46px;padding:0 20px;border-radius:14px;font:700 15px Inter,sans-serif;cursor:pointer;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#EDE4FF;transition:transform .15s,background .15s;}',
    '#hwIntro .hi-btn:hover{transform:translateY(-1px);background:rgba(255,255,255,.12);}',
    '#hwIntro .hi-btn.go{border:none;color:#2A1200;background:linear-gradient(135deg,#FFC14D,#FF7A1A);box-shadow:0 12px 30px -10px rgba(255,122,26,.7);}',
    '#hwIntro .hi-btn.go:hover{background:linear-gradient(135deg,#FFD06E,#FF8A33);}',
    '#hwIntro .hi-mute{position:absolute;right:14px;top:14px;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#EDE4FF;font-size:16px;cursor:pointer;}',
    '#hwIntro .hi-small{margin-top:14px;font-size:12.5px;color:#A898C8;}',
    '#hwIntro.out{transition:opacity .45s ease;opacity:0;}',
    '#hwIntro .hi-bolt{position:absolute;inset:0;pointer-events:none;opacity:0;will-change:opacity;}',
    '#hwIntro .hi-bolt svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;}',
    '#hwIntro .hi-sky{position:absolute;inset:0;pointer-events:none;opacity:0;will-change:opacity;}',
    '#hwIntro .hi-ring{position:absolute;width:640px;height:640px;margin:-320px 0 0 -320px;border-radius:50%;opacity:0;pointer-events:none;will-change:transform,opacity;',
    '  background:radial-gradient(circle,transparent 56%,rgba(255,190,90,.95) 63%,rgba(255,120,20,.55) 68%,transparent 75%);}',
    '.pts-host.pt-hw .pts-logo.hw-pop::after{animation:hwPop .6s cubic-bezier(.3,1.8,.5,1);} @keyframes hwPop{0%{transform:scale(.3);}60%{transform:scale(1.7) rotate(-12deg);}100%{transform:none;}}',
    '@media (max-width:560px){#hwIntro .hi-pumpkin{width:200px;margin-left:-100px;} #hwIntro .hi-card{padding-top:70px;} #hwIntro .hi-moon{width:80px;height:80px;}}'
  ].join('\n');

  function play() {
    if (document.getElementById('hwIntro')) return;
    introRunning = true; document.documentElement.classList.remove('pt-hw-pk');      // the logo waits for the big pumpkin
    try { localStorage.setItem(seenKey(), '1'); } catch (e) {}
    if (!document.getElementById('hwIntroCss')) { var st = document.createElement('style'); st.id = 'hwIntroCss'; st.textContent = CSS; document.head.appendChild(st); }
    var ov = document.createElement('div'); ov.id = 'hwIntro'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'hiT');
    ov.innerHTML = '<div class="hi-night"></div><div class="hi-stars"></div><div class="hi-moon"></div><div class="hi-fog"></div><div class="hi-flash"></div>' +
      '<div class="hi-card"><button type="button" class="hi-mute" aria-pressed="true" title="Music on/off" aria-label="Music on or off">🔊</button>' +
      '<h2 id="hiT">🎃 Halloween has arrived at PalaTrack!</h2>' +
      '<p>For the spooky season, PalaTrack is dressed up: you’ll spot little surprises all over the app.</p>' +
      '<div class="hi-list"><span>🕸️ Cobwebs</span><span>🕷️ A spider (click it!)</span><span>🦇 Bats now and then</span><span>👻 A friendly ghost</span></div>' +
      '<p>Not your thing? Turn it off anytime in <b>Settings → Halloween decorations</b>. It switches itself off after Halloween.</p>' +
      '<div class="hi-btns" style="margin-top:18px"><button type="button" class="hi-btn" data-hi="off">Turn it off</button><button type="button" class="hi-btn go" data-hi="keep">Keep the spooky vibes 🎃</button></div>' +
      '<div class="hi-small">Happy Halloween from the PalaTrack team 🦇</div></div>' +
      '<div class="hi-pumpkin">' + PUMPKIN + '</div>';
    document.body.appendChild(ov);
    var pumpkin = ov.querySelector('.hi-pumpkin'), card = ov.querySelector('.hi-card'), flash = ov.querySelector('.hi-flash');
    var a = audio(), t0 = a ? a.currentTime + 0.05 : 0;
    if (a) loadLaugh();

    function showCard() {
      ov.classList.add('card');
      // the pumpkin settles on top of the card
      // the card ends at translate(-50%,-44%): its top edge is 44% of its height above the middle of the screen
      var targetY = -0.44 * card.offsetHeight - 6, s = innerWidth < 560 ? 0.62 : 0.58;
      pumpkin.animate([{transform: pumpkin.style.transform || 'translate3d(0,0,0) scale(1)'}, {transform: 'translate3d(0,' + targetY + 'px,0) scale(' + s + ')'}], {duration: 700, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'forwards'});
      ov.querySelector('[data-hi="keep"]').focus();
      if (!reduced) { circleBats(); floatGhosts(); boltTimer = setTimeout(strike, 1400); }
      if (a) startMusic();
    }
    if (reduced) { ov.classList.add('on'); pumpkin.style.display = 'none'; card.style.paddingTop = '30px'; showCard(); }
    else {
      requestAnimationFrame(function () { ov.classList.add('on'); });
      if (a) { thunder(t0 + 0.15); organ(t0 + 0.55, [146.8, 174.6, 220, 293.7], 2.4, 0.5); ghostGlide(t0 + 1.0); }
      flash.animate([{opacity: 0}, {opacity: 0.85, offset: 0.08}, {opacity: 0.1, offset: 0.2}, {opacity: 0.6, offset: 0.3}, {opacity: 0}], {duration: 900, delay: 150, easing: 'ease-out'});
      pumpkin.animate([{transform: 'translate3d(0,70vh,0) scale(.5) rotate(-10deg)'}, {transform: 'translate3d(0,-20px,0) scale(1.08) rotate(3deg)', offset: 0.7}, {transform: 'translate3d(0,0,0) scale(1) rotate(0)'}],
        {duration: 1000, delay: 350, easing: 'cubic-bezier(.2,.9,.2,1)', fill: 'both'});
      setTimeout(burstBats, 1150);
      setTimeout(showCard, 2300);
    }

    function burstBats() {
      for (var i = 0; i < 22; i++) (function (i) {
        var b = document.createElement('div'); b.className = 'hi-bat'; b.innerHTML = BAT; ov.appendChild(b);
        var ang = (i / 22) * Math.PI * 2 + Math.random() * 0.3, dist = Math.max(innerWidth, innerHeight) * (0.6 + Math.random() * 0.4), s = 0.6 + Math.random() * 0.9, f = Math.cos(ang) < 0 ? -1 : 1;
        b.animate([{transform: 'translate3d(0,0,0) scale(' + (0.2 * f) + ',0.2)', opacity: 0}, {transform: 'translate3d(' + Math.cos(ang) * dist * 0.25 + 'px,' + Math.sin(ang) * dist * 0.25 + 'px,0) scale(' + (s * f) + ',' + s + ')', opacity: 1, offset: 0.2},
          {transform: 'translate3d(' + Math.cos(ang) * dist + 'px,' + (Math.sin(ang) * dist - 60) + 'px,0) scale(' + (s * 1.3 * f) + ',' + (s * 1.3) + ')', opacity: 1}],
          {duration: 1500 + Math.random() * 700, delay: i * 25, easing: 'cubic-bezier(.3,.6,.4,1)'}).onfinish = function () { b.remove(); };
      })(i);
    }
    function circleBats() {
      for (var i = 0; i < 6; i++) (function (i) {
        var b = document.createElement('div'); b.className = 'hi-bat'; b.innerHTML = BAT; b.style.opacity = '.85'; ov.insertBefore(b, card);
        var rx = Math.min(innerWidth * 0.42, 560), ry = Math.min(innerHeight * 0.36, 300), dur = 9000 + i * 1300, ph = i / 6, frames = [];
        for (var k = 0; k <= 24; k++) { var t = (k / 24 + ph) * Math.PI * 2, f = Math.sin(t) > 0 ? -1 : 1, s = 0.55 + 0.25 * Math.sin(t * 2);
          frames.push({transform: 'translate3d(' + Math.cos(t) * rx + 'px,' + Math.sin(t) * ry + 'px,0) scale(' + (s * f) + ',' + s + ')'}); }
        b.animate(frames, {duration: dur, iterations: Infinity});
      })(i);
    }
    function floatGhosts() {
      [0, 1, 2].forEach(function (i) {
        var g = document.createElement('div'); g.className = 'hi-ghost'; g.innerHTML = GHOST; ov.insertBefore(g, card);
        var y = innerHeight * (0.2 + i * 0.25), dir = i % 2 ? -1 : 1, x0 = dir > 0 ? -100 : innerWidth + 40, x1 = dir > 0 ? innerWidth + 40 : -100;
        g.animate([{transform: 'translate3d(' + x0 + 'px,' + y + 'px,0) scaleX(' + dir + ')', opacity: 0}, {opacity: 0.75, offset: 0.1},
          {transform: 'translate3d(' + (x0 + (x1 - x0) * 0.5) + 'px,' + (y - 40) + 'px,0) scaleX(' + dir + ')', opacity: 0.75, offset: 0.5}, {opacity: 0.75, offset: 0.9},
          {transform: 'translate3d(' + x1 + 'px,' + y + 'px,0) scaleX(' + dir + ')', opacity: 0}], {duration: 14000 + i * 3000, delay: i * 2500, iterations: Infinity, easing: 'ease-in-out'});
      });
    }
    // "Keep the spooky vibes": the card shrinks into the pumpkin, a bass drop, the screen shakes, a shockwave,
    // bats burst out, the night opens up from the pumpkin and the pumpkin flies into the logo
    function finale() {
      if (ov.classList.contains('out') || ov.dataset.fin) return;
      ov.dataset.fin = '1'; document.removeEventListener('keydown', key, true); clearTimeout(boltTimer);
      // clear what's still moving under the pop-up, so the finale has the stage to itself
      ov.querySelectorAll('.hi-ghost, .hi-bat').forEach(function (el) { el.getAnimations().forEach(function (x) { x.cancel(); }); el.remove(); });
      var fog = ov.querySelector('.hi-fog'); if (fog) fog.style.animation = 'none';
      if (musicBus && ac) musicBus.gain.setTargetAtTime(0, ac.currentTime, 0.08);
      // when the laugh will end (it starts 0.3 s after the drop and slows a little as it flies away)
      var laughEnd = function (d) { return d + 0.3 + (laughBuf ? laughBuf.duration : LAUGH_LEN) / 0.93; };
      var drop = a ? bassDrop(ac.currentTime + 0.02, laughEnd(ac.currentTime + 0.52)) : 0, dropIn = 500;
      // where the pumpkin is now
      var pr = pumpkin.getBoundingClientRect(), pc = {x: pr.left + pr.width / 2, y: pr.top + pr.height / 2};
      var m = new DOMMatrix(getComputedStyle(pumpkin).transform), base = {x: pc.x - m.e, y: pc.y - m.f}, sc = m.a || 1;
      pumpkin.getAnimations().forEach(function (x) { x.cancel(); }); pumpkin.style.transform = 'translate3d(' + m.e + 'px,' + m.f + 'px,0) scale(' + sc + ')';
      // 1. the card shrinks into the pumpkin; the pumpkin swells
      card.style.transition = 'none';
      card.animate([{transform: 'translate(-50%,-44%) scale(1)', opacity: 1}, {transform: 'translate(-50%,-44%) scale(1.04)', opacity: 1, offset: 0.25},
        {transform: 'translate(-50%,' + (-44 - 20) + '%) scale(.05)', opacity: 0}], {duration: dropIn, easing: 'cubic-bezier(.6,0,.8,.4)', fill: 'forwards'});
      pumpkin.animate([{transform: 'translate3d(' + m.e + 'px,' + m.f + 'px,0) scale(' + sc + ')'}, {transform: 'translate3d(' + m.e + 'px,' + (m.f + 30) + 'px,0) scale(' + (sc * 1.5) + ') rotate(-6deg)'}],
        {duration: dropIn, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards'});
      ov.querySelector('.hi-glow').style.animation = 'none';
      setTimeout(function () {
        // 2. THE DROP: shake, shockwave, bats
        ov.animate([{transform: 'translate(0,0)'}, {transform: 'translate(-14px,9px)'}, {transform: 'translate(12px,-10px)'}, {transform: 'translate(-9px,-6px)'},
          {transform: 'translate(8px,7px)'}, {transform: 'translate(-4px,3px)'}, {transform: 'translate(0,0)'}], {duration: 460, easing: 'linear'});
        var c = pumpkin.getBoundingClientRect(), cx = c.left + c.width / 2, cy = c.top + c.height / 2;
        var ring = document.createElement('div'); ring.className = 'hi-ring'; ring.style.left = cx + 'px'; ring.style.top = cy + 'px'; ov.appendChild(ring);
        ring.animate([{transform: 'scale(.08)', opacity: 1}, {transform: 'scale(3.2)', opacity: 0}], {duration: 850, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards'});
        for (var i = 0; i < 16; i++) (function (i) {
          var b = document.createElement('div'); b.className = 'hi-bat'; b.innerHTML = BAT; b.style.left = cx + 'px'; b.style.top = cy + 'px'; ov.appendChild(b);
          var ang = (i / 16) * Math.PI * 2 + Math.random() * 0.3, dist = Math.max(innerWidth, innerHeight) * (0.7 + Math.random() * 0.4), s = 0.7 + Math.random() * 0.8, f = Math.cos(ang) < 0 ? -1 : 1;
          b.animate([{transform: 'translate3d(0,0,0) scale(' + (0.3 * f) + ',0.3)', opacity: 1},
            {transform: 'translate3d(' + Math.cos(ang) * dist + 'px,' + Math.sin(ang) * dist + 'px,0) scale(' + (s * 1.4 * f) + ',' + (s * 1.4) + ')', opacity: 1}],
            {duration: 900 + Math.random() * 400, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards'});
        })(i);
        // 3. the night opens up from the pumpkin, and the pumpkin flies into the logo
        var night = ov.querySelector('.hi-night');
        ['.hi-stars', '.hi-moon', '.hi-fog'].forEach(function (q) { var el = ov.querySelector(q); if (el) el.animate([{opacity: 1}, {opacity: 0}], {duration: 500, fill: 'forwards'}); });
        night.animate([{opacity: 0.97}, {opacity: 0}], {duration: 750, delay: 100, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards'});
        var logo = document.querySelector('.pts-host .pts-logo'), lr = logo ? logo.getBoundingClientRect() : null;
        var tx = lr ? lr.right - 4 - base.x : innerWidth / 2 - base.x, ty = lr ? lr.bottom - 4 - base.y : -innerHeight - base.y;
        pumpkin.getAnimations().forEach(function (x) { x.commitStyles && x.commitStyles(); x.cancel(); });
        var LAUGH_AT = 0.3;   // just after the boom, so you hear both
        if (a) laugh(ac.currentTime + LAUGH_AT);
        // the pumpkin hovers and cackles first, then spins off into the logo
        var FLY = 2300;      // hover and laugh first, then fly into the logo
        pumpkin.animate([{transform: pumpkin.style.transform},
          {transform: 'translate3d(' + m.e + 'px,' + (m.f - 70) + 'px,0) scale(' + (sc * 1.25) + ') rotate(-8deg)', offset: 0.18},
          {transform: 'translate3d(' + m.e + 'px,' + (m.f - 85) + 'px,0) scale(' + (sc * 1.32) + ') rotate(7deg)', offset: 0.45},
          {transform: 'translate3d(' + m.e + 'px,' + (m.f - 80) + 'px,0) scale(' + (sc * 1.3) + ') rotate(-5deg)', offset: 0.7},
          {transform: 'translate3d(' + tx + 'px,' + ty + 'px,0) scale(.08) rotate(720deg)'}], {duration: FLY, delay: 60, easing: 'ease-in-out', fill: 'forwards'});
        // shaking with laughter: a bounce on every HA, eyes flaring
        var svgEl = pumpkin.querySelector('svg'), beats = LAUGH_BEATS, TOTAL = LAUGH_AT + 2.0;
        svgEl.animate(beats.reduce(function (fr, b) { var o = (b + LAUGH_AT) / TOTAL; fr.push({transform: 'translateY(0) scale(1,1)', offset: Math.max(0, o - 0.02)}, {transform: 'translateY(-7px) scale(1.06,.9)', offset: Math.min(1, o + 0.02)}); return fr; },
          [{transform: 'translateY(0) scale(1,1)', offset: 0}]).concat([{transform: 'translateY(0) scale(1,1)', offset: 1}]), {duration: TOTAL * 1000, easing: 'ease-out'});
        var glow = ov.querySelector('.hi-glow'); if (glow) glow.animate([{opacity: 1}, {opacity: 0.55}, {opacity: 1}], {duration: 160, delay: LAUGH_AT * 1000, iterations: 11});
        setTimeout(function () { landPumpkin(); if (logo) { logo.classList.remove('hw-pop'); void logo.offsetWidth; logo.classList.add('hw-pop'); } }, FLY + 80);   // it lands: the little pumpkin appears
        setTimeout(function () { stopMusic(); ov.remove(); }, FLY + 250);   // the laugh fades out by itself
      }, dropIn);
    }
    // ---- lightning streaks in the background, now and then, with a distant rumble ----
    var boltTimer = null;
    function boltPath(x0, y1) {
      var x = x0, y = -10, pts = [[x, y]], step = (y1 + 10) / 14;
      for (var i = 0; i < 14; i++) { y += step * (0.7 + Math.random() * 0.6); x += (Math.random() - 0.5) * 70; pts.push([Math.round(x), Math.round(y)]); }
      return pts;
    }
    function strike() {
      if (!document.body.contains(ov) || ov.dataset.fin || ov.classList.contains('out')) return;
      var W = innerWidth, H = innerHeight, left = Math.random() < 0.5;
      var x0 = left ? W * (0.04 + Math.random() * 0.22) : W * (0.74 + Math.random() * 0.22), y1 = H * (0.55 + Math.random() * 0.3);
      var main = boltPath(x0, y1), d = 'M' + main.map(function (p) { return p.join(' '); }).join(' L');
      // sometimes a side branch
      if (Math.random() < 0.7) { var from = main[5 + Math.floor(Math.random() * 4)], bx = from[0], by = from[1], dir = left ? 1 : -1, br = [[bx, by]];
        for (var k = 0; k < 6; k++) { bx += dir * (14 + Math.random() * 26); by += 22 + Math.random() * 30; br.push([Math.round(bx), Math.round(by)]); }
        d += ' M' + br.map(function (p) { return p.join(' '); }).join(' L'); }
      var bolt = document.createElement('div'); bolt.className = 'hi-bolt';
      bolt.innerHTML = '<svg aria-hidden="true"><path d="' + d + '" fill="none" stroke="rgba(190,160,255,.35)" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="rgba(225,210,255,.75)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<path d="' + d + '" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>';
      var sky = document.createElement('div'); sky.className = 'hi-sky';
      sky.style.background = 'radial-gradient(60% 70% at ' + Math.round(x0 / W * 100) + '% 20%, rgba(200,180,255,.55), transparent 70%)';
      ov.insertBefore(sky, card); ov.insertBefore(bolt, card);
      var flicker = [{opacity: 0}, {opacity: 1, offset: 0.06}, {opacity: 0.25, offset: 0.2}, {opacity: 1, offset: 0.3}, {opacity: 0.6, offset: 0.5}, {opacity: 0}];
      bolt.animate(flicker, {duration: 650, easing: 'ease-out'}).onfinish = function () { bolt.remove(); };
      sky.animate([{opacity: 0}, {opacity: 0.8, offset: 0.06}, {opacity: 0.15, offset: 0.2}, {opacity: 0.6, offset: 0.3}, {opacity: 0}], {duration: 700, easing: 'ease-out'}).onfinish = function () { sky.remove(); };
      if (ac && musicBus) thunder(ac.currentTime + 0.35 + Math.random() * 0.5, 0.22, musicBus);   // the rumble arrives a moment later (it's far away)
      boltTimer = setTimeout(strike, 4000 + Math.random() * 5000);
    }
    function close(off) {
      if (ov.classList.contains('out') || ov.dataset.fin) return;
      if (!off && !reduced) { finale(); return; }
      clearTimeout(boltTimer); stopMusic(); ov.classList.add('out');
      if (!off) landPumpkin(); else introRunning = false;     // no flight (animations off): it simply appears; turned off: no Halloween
      if (off && window.ptHalloween) window.ptHalloween.set(false);
      setTimeout(function () { ov.remove(); }, 480);
      document.removeEventListener('keydown', key, true);
    }
    function key(e) { if (e.key === 'Escape') { e.preventDefault(); close(false); } }
    document.addEventListener('keydown', key, true);
    ov.addEventListener('click', function (e) {
      var b = e.target.closest('[data-hi]');
      if (b) { close(b.dataset.hi === 'off'); return; }
      if (e.target.closest('.hi-mute')) {
        musicOn = !musicOn; var m = e.target.closest('.hi-mute'); m.textContent = musicOn ? '🔊' : '🔇'; m.setAttribute('aria-pressed', String(musicOn));
        if (musicBus && ac) musicBus.gain.setTargetAtTime(musicOn ? 1 : 0, ac.currentTime, 0.1);
      }
    });
  }
  window.addEventListener('pt-welcome-dismissed', function () { if (inSeason() && decoOn() && !seen()) play(); });
  // The little pumpkin on the logo: only after this account has seen the intro, so that the first time
  // the big pumpkin flies to an empty logo and the little one appears when it lands (then it stays).
  var introRunning = false;
  function updateLogoPumpkin() { if (!introRunning) document.documentElement.classList.toggle('pt-hw-pk', seen()); }
  function landPumpkin() { introRunning = false; document.documentElement.classList.add('pt-hw-pk'); }
  updateLogoPumpkin();
  // who is logged in is only known a moment after the page loads: check again then
  (function waitForAuth(tries) {
    try { if (window.firebase && firebase.auth) { firebase.auth().onAuthStateChanged(function () { updateLogoPumpkin(); }); return; } } catch (e) {}
    if (tries < 40) setTimeout(function () { waitForAuth(tries + 1); }, 250);
  })(0);
  // render the bass drop into another audio context (used to make a preview file)
  function renderLaugh(ctx, buf) { var pa = ac, pb = laughBuf; ac = ctx; laughBuf = buf; try { laugh(0.05); } finally { ac = pa; laughBuf = pb; } }
  function renderFinale(ctx, dest, buf) {
    var pa = ac, pm = master, pb = laughBuf; ac = ctx; master = dest; laughBuf = buf;
    try { var d = bassDrop(0.05, 0.55 + 0.3 + buf.duration / 0.93); laugh(d + 0.3); } finally { ac = pa; master = pm; laughBuf = pb; }
  }
  function renderDrop(ctx, dest) { var pa = ac, pm = master; ac = ctx; master = dest; try { bassDrop(0.05); } finally { ac = pa; master = pm; } }
  window.ptHalloweenIntro = {play: play, reset: function () { try { localStorage.removeItem(seenKey()); } catch (e) {} return 'The Halloween surprise will show again for this account.'; }, _song: {round: songRound, bus: songBus, loop: LOOP, drop: renderDrop, laugh: renderLaugh, finale: renderFinale}};      // to show it again; _song renders the music to a file
})();

/* ---------------------------------------------------------------------------
   The tour of the side panel (for new accounts, and again via Help → Take the tour).
   The screen darkens and one part of the side panel at a time is lit up with a rounded
   rectangle; a bubble next to it explains it. The spotlight glides from item to item with a
   quiet note that climbs a little higher every step; at the end two soft notes. Keys: → / Enter next, ← back, Esc skip. Sound follows the 🔊 button (ptThemeSound).
   window.ptSidebarTour.start({onFinish}) starts it; available() says whether the side panel is
   on screen (on small screens it's folded away).
   --------------------------------------------------------------------------- */
(function () {
  var STEPS = [
    {center: true, emoji: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9.5 9-6.5 9 6.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>', title: 'Welcome to PalaTrack{name}!', text: 'A one-minute look at everything in the side panel.', next: 'Show me around'},
    {sel: ['#seqSidebarUser'], title: 'This is you', text: 'Your photo, name and role, as your team sees you. Change them in <b>Settings</b>.'},
    {label: '', title: 'Your daily work', items: [
      {sel: '#navHome', name: 'Home', text: 'Today’s tasks, follow-ups and team activity.'},
      {sel: '#navDashboard', name: 'Lead boards', text: 'Your pipeline, from first contact to closed deal.'},
      {sel: '#navTasks', name: 'Time management', text: 'Your to-do list and time tracking.'},
      {sel: '#navCalendar', name: 'Calendar', text: 'Tasks and meetings, synced with Google or Outlook.'}]},
    {label: 'Email', title: 'Email', items: [
      {sel: '#navSequences', name: 'Sequences', text: 'Follow-ups that send themselves until they reply.'},
      {sel: '#navCampaigns', name: 'Email campaigns', text: 'One personal email to many leads at once.'},
      {sel: '#navScheduled', name: 'Scheduled', text: 'Every email waiting to go out.'}]},
    {label: 'LinkedIn', title: 'LinkedIn', items: [
      {sel: '#navLinkedinSeq', name: 'LinkedIn DM log', text: 'Every prospect conversation, and who’s waiting on you.'},
      {sel: '#navLinkedinPost', name: 'LinkedIn Post', text: 'Write, schedule and publish your posts.'},
      {sel: '#navContentWriter', name: 'Content writer', text: 'Turns your week into posts, in your own words.'}]},
    {label: 'Instagram', title: 'Instagram', items: [
      {sel: '#navInstagramDm', name: 'Instagram DM log', text: 'Every Instagram conversation with prospects.'},
      {sel: '#navInstagramAnalytics', name: 'Analytics', text: 'Visits, followers, reach and new conversations.'}]},
    {label: 'Landing pages', title: 'Landing pages', items: [
      {sel: '#navLandingTypes', name: 'Types', text: 'Pages that turn visitors into booked calls.'},
      {sel: '#navBooking', name: 'Booking pages', text: 'Your page where people book a call with you.'},
      {sel: '#navBookingStats', name: 'Booking analytics', text: 'Who visits, where they come from, who books.'}]},
    {label: 'Clients', title: 'Clients', items: [
      {sel: '#navClients', name: 'Client processes', text: 'A personal onboarding page for every new client.'},
      {sel: '#navOfferDoc', name: 'Offer Doc', text: 'An offer document that sells after the call.'}]},
    {label: 'Workspace', title: 'Your workspace', items: [
      {sel: '#navChat', name: 'Team chat', text: 'Message your teammates.'},
      {sel: '#navLibrary', name: 'Library', text: 'Scripts, objection answers and templates.'},
      {sel: '#navTeam', name: 'Team', text: 'Invite colleagues and set what they can do.'}]},
    {sel: ['.pts-theme'], title: 'Light, dark and sound', items: [
      {sel: '#themeLightBtn', name: 'Light and Dark', text: 'Pick the look you like. PalaTrack remembers it.'},
      {sel: '#ptSoundBtn', name: 'Sound', text: 'Turn PalaTrack’s sounds on or off.'}]},
    {title: 'Settings', items: [
      {sel: '#helpMenuToggle', name: 'Settings', text: 'Your account, billing, help, and this tour again.'}]},
    {center: true, emoji: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>', title: 'You’re all set!', text: 'A good first step: open <b>Lead boards</b> and add your first lead.', next: 'Let’s go', last: true}
  ];
  var CSS = [
    '#ptTour{position:fixed;inset:0;z-index:9000;font-family:Inter,system-ui,sans-serif;}',
    '#ptTour .tt-shade{position:absolute;inset:0;background:rgba(12,14,19,.42);opacity:0;transition:opacity .35s ease;}',
    '#ptTour.center .tt-shade{opacity:1;}',
    '#ptTour .tt-hole{position:absolute;border-radius:11px;box-shadow:0 0 0 200vmax rgba(12,14,19,.42),0 0 0 1px rgba(255,255,255,.85),0 12px 32px -12px rgba(0,0,0,.35);',
    '  transition:top .45s cubic-bezier(.4,0,.2,1),left .45s cubic-bezier(.4,0,.2,1),width .45s cubic-bezier(.4,0,.2,1),height .45s cubic-bezier(.4,0,.2,1),opacity .3s ease;pointer-events:none;}',
    '#ptTour.center .tt-hole{opacity:0;}',
    '#ptTour .tt-bubble{position:absolute;width:340px;max-width:calc(100vw - 32px);background:var(--panel,#fff);color:var(--ink,#16202C);border-radius:18px;padding:18px 20px 16px;',
    '  border:1px solid rgba(12,14,19,.06);box-shadow:0 1px 2px rgba(12,14,19,.06),0 28px 60px -22px rgba(12,14,19,.45);transition:top .45s cubic-bezier(.4,0,.2,1),left .45s cubic-bezier(.4,0,.2,1),opacity .25s ease;}',
    '#ptTour .tt-bubble.wide{width:400px;}',
    '#ptTour .tt-list{display:flex;flex-direction:column;gap:12px;margin-top:6px;}',
    '#ptTour .tt-item{display:grid;grid-template-columns:22px 1fr;column-gap:9px;align-items:start;}',
    '#ptTour .tt-ic{width:22px;height:22px;display:flex;align-items:center;justify-content:center;color:var(--slate,#5B606B);margin-top:1px;} #ptTour .tt-ic svg{width:16px;height:16px;}',
    '#ptTour .tt-item b{display:block;font-size:14px;font-weight:600;color:var(--ink,#16202C);margin-bottom:1px;} #ptTour .tt-item span{display:block;font-size:13.5px;line-height:1.5;color:var(--slate,#5B6B7F);}',
    '#ptTour .tt-bubble::before{content:"";position:absolute;left:-8px;top:var(--ay,28px);width:16px;height:16px;background:inherit;transform:rotate(45deg);border-radius:3px;}',
    '#ptTour .tt-bubble.s-l::before{left:auto;right:-8px;} #ptTour .tt-bubble.s-b::before{top:-8px;left:var(--ax,28px);} #ptTour .tt-bubble.s-t::before{top:auto;bottom:-8px;left:var(--ax,28px);}',
    '#ptTour.center .tt-bubble{width:420px;text-align:center;padding:30px 28px 22px;} #ptTour.center .tt-bubble::before{display:none;}',
    '#ptTour .tt-emoji{width:48px;height:48px;margin:0 auto 16px;border-radius:14px;background:var(--panel-alt,#F3F2EF);border:1px solid rgba(12,14,19,.06);color:var(--ink,#0C0E13);display:flex;align-items:center;justify-content:center;} #ptTour .tt-emoji svg{width:22px;height:22px;}',
    '#ptTour h3{margin:0 0 8px;font:600 18px/1.3 "Inter Tight",Inter,sans-serif;letter-spacing:-.015em;} #ptTour.center h3{font-size:22px;}',
    '#ptTour p{margin:0;font-size:14px;line-height:1.6;color:var(--slate,#5B6B7F);} #ptTour p b{color:var(--ink,#16202C);font-weight:700;}',
    '#ptTour .tt-btns{display:flex;align-items:center;gap:8px;margin-top:20px;} #ptTour.center .tt-btns{justify-content:center;}',
    '#ptTour .tt-skip{margin-right:auto;border:none;background:none;color:var(--slate-light,#8A8F99);font-size:13px;font-weight:500;cursor:pointer;padding:6px 2px;} #ptTour .tt-skip:hover{color:var(--ink,#0C0E13);}',
    '#ptTour.center .tt-skip{margin-right:0;}',
    '#ptTour .tt-btn{height:36px;padding:0 16px;border-radius:10px;font:600 13.5px Inter,sans-serif;cursor:pointer;border:1px solid var(--border,#E3E1DC);background:var(--panel,#fff);color:var(--ink,#0C0E13);outline:none;transition:background-color .15s ease,border-color .15s ease;}',
    '#ptTour .tt-btn:hover{background:var(--panel-alt,#F6F5F2);}',
    '#ptTour .tt-btn.go{border:1px solid #0C0E13;color:#fff;background:#0C0E13;box-shadow:none;}',
    '#ptTour .tt-btn.go:hover{background:#262A33;border-color:#262A33;}',
    '#ptTour .tt-btn:focus-visible{outline:none;box-shadow:0 0 0 3px rgba(12,14,19,.14);} #ptTour .tt-skip:focus-visible{outline:none;color:var(--ink,#0C0E13);} #ptTour button:focus:not(:focus-visible){outline:none;box-shadow:none;}',
    'html[data-theme="dark"] #ptTour .tt-btn.go{background:#EDEDEF;border-color:#EDEDEF;color:#0C0E13;} html[data-theme="dark"] #ptTour .tt-btn.go:hover{background:#fff;}',
    'html[data-theme="dark"] #ptTour .tt-bubble{border-color:rgba(255,255,255,.08);} html[data-theme="dark"] #ptTour .tt-emoji{border-color:rgba(255,255,255,.08);}',
    'html[data-theme="dark"] #ptTour .tt-btn:focus-visible{box-shadow:0 0 0 3px rgba(255,255,255,.18);}',
    '#ptTour .tt-dots{display:flex;gap:5px;justify-content:center;margin-top:16px;} #ptTour .tt-dots i{width:5px;height:5px;border-radius:50%;background:var(--border,#E3E1DC);transition:width .3s ease,background-color .3s ease;} #ptTour .tt-dots i.on{width:16px;border-radius:3px;background:var(--ink,#0C0E13);}',
    '.tt-confetti{position:fixed;inset:0;z-index:9100;pointer-events:none;overflow:hidden;}',
    '@media (prefers-reduced-motion: reduce){#ptTour *,#ptTour{transition:none !important;animation:none !important;}}'
  ].join('\n');

  // ---------- sound (follows the 🔊 button next to Light/Dark) ----------
  var ac = null;
  function soundOn() { try { return localStorage.getItem('ptThemeSound') !== 'off'; } catch (e) { return true; } }
  function audio() { if (!soundOn()) return null; try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; } catch (e) { return null; } }
  function bell(f, t, vol, len) {
    var g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(ac.destination);
    [[1, 1, 'sine'], [2.76, 0.28, 'sine'], [5.4, 0.08, 'sine'], [1, 0.4, 'triangle']].forEach(function (p) { var o = ac.createOscillator(), h = ac.createGain(); o.type = p[2]; o.frequency.value = f * p[0]; h.gain.value = p[1]; o.connect(h); h.connect(g); o.start(t); o.stop(t + len + 0.05); });
  }
  function swoosh(t) {
    var len = ac.sampleRate * 0.3, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var n = ac.createBufferSource(), bp = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = b; bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(500, t); bp.frequency.exponentialRampToValueAtTime(2200, t + 0.25);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
    n.connect(bp); bp.connect(g); g.connect(ac.destination); n.start(t); n.stop(t + 0.32);
  }
  var SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98, 1760, 2093, 2349.3, 2637, 3136];   // a pentatonic climb
  function stepSound(i) { var a = audio(); if (!a) return; var t = a.currentTime + 0.02; bell(SCALE[Math.min(i, SCALE.length - 1)] / 2, t + 0.02, 0.04, 0.8); }   // one quiet note per step
  function startSound() { var a = audio(); if (!a) return; var t = a.currentTime + 0.02; [392, 523.25].forEach(function (f, k) { bell(f, t + k * 0.1, 0.045, 1.4); }); }
  function fanfare() {
    var a = audio(); if (!a) return; var t = a.currentTime + 0.02;
    [659.25, 987.77].forEach(function (f, k) { bell(f, t + k * 0.11, 0.05, 1.6); });   // two soft notes, like a quiet 'done'
  }
  function confetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var layer = document.createElement('div'); layer.className = 'tt-confetti'; layer.setAttribute('aria-hidden', 'true'); document.body.appendChild(layer);
    var colors = ['#1B59A5', '#7A4FB5', '#FF9D00', '#1F5C4F', '#C0392B', '#3730B3', '#F5B700', '#2EA36F'], W = innerWidth, H = innerHeight;
    for (var i = 0; i < 130; i++) {
      var el = document.createElement('i'), w = 6 + Math.random() * 6, h = Math.random() < 0.5 ? 12 + Math.random() * 8 : w, x = Math.random() * W, drift = (Math.random() - 0.5) * 160, rot = (Math.random() - 0.5) * 900;
      el.style.cssText = 'position:absolute;left:0;top:0;width:' + w + 'px;height:' + h + 'px;background:' + colors[i % colors.length] + ';border-radius:' + (Math.random() < 0.25 ? '50%' : '2px') + ';will-change:transform;';
      layer.appendChild(el);
      el.animate([{transform: 'translate3d(' + x + 'px,-30px,0) rotate(0)'}, {transform: 'translate3d(' + (x + drift) + 'px,' + (H + 40) + 'px,0) rotate(' + rot + 'deg)'}],
        {duration: 2400 + Math.random() * 1400, delay: Math.random() * 500, easing: 'linear', fill: 'forwards'});
    }
    setTimeout(function () { layer.remove(); }, 4600);
  }

  // ---------- the tour ----------
  var root = null, idx = 0, opts = {}, steps = [];
  function host() { return document.querySelector('.pts-host'); }
  function available() { var h = host(); if (!h) return false; var r = h.getBoundingClientRect(); return r.width > 120 && r.right > 0 && getComputedStyle(h).display !== 'none'; }
  function targets(step) { return step.sel || (step.items || []).map(function (it) { return it.sel; }); }
  function rectOf(step) {
    var els = targets(step).map(function (s) { return document.querySelector(s); }).filter(function (e) { return e && e.offsetParent !== null; });
    if (!els.length) return null;
    if (step.label) {                                                  // the section title (EMAIL, LINKEDIN…) belongs to the group
      var lab = [].slice.call(document.querySelectorAll('.pts-host .seq-sidebar-label')).filter(function (l) { return l.textContent.trim().toLowerCase() === step.label.toLowerCase(); })[0];
      if (lab) els.unshift(lab);
    }
    if (step.page) { var b0 = els[0].getBoundingClientRect(); if (b0.top < 70 || b0.bottom > innerHeight - 40) els[0].scrollIntoView({block: b0.height > innerHeight * 0.6 ? 'start' : 'center', behavior: 'instant'}); }
    else {
      els[0].scrollIntoView({block: 'nearest'}); els[els.length - 1].scrollIntoView({block: 'nearest'});
      // leave room around it, so the lit-up box never gets cut off at the top or bottom of the screen
      var sc = host(), lo = els.reduce(function (m, e) { return Math.max(m, e.getBoundingClientRect().bottom); }, 0), hi = els.reduce(function (m, e) { return Math.min(m, e.getBoundingClientRect().top); }, 1e9);
      if (sc && sc.scrollHeight > sc.clientHeight) {
        if (lo > innerHeight - 24) sc.scrollTop += lo - (innerHeight - 24);
        else if (hi < 24) sc.scrollTop -= 24 - hi;
      }
    }
    var r = els.reduce(function (a, e) { var b = e.getBoundingClientRect(); return a ? {left: Math.min(a.left, b.left), top: Math.min(a.top, b.top), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom)} : {left: b.left, top: b.top, right: b.right, bottom: b.bottom}; }, null);
    var L = Math.max(12, r.left - 6), T = Math.max(12, r.top - 6), R = Math.min(innerWidth - 12, r.right + 6), B = Math.min(innerHeight - 12, r.bottom + 6);
    return {left: L, top: T, width: R - L, height: B - T};
  }
  function render(withSound) {
    var s = steps[idx], hole = root.querySelector('.tt-hole'), bub = root.querySelector('.tt-bubble');
    var name = ''; try { var n = (document.getElementById('seqSidebarUserName') || {}).textContent || ''; n = n.trim().split(/\s+/)[0]; if (n && n !== '…') name = ', ' + n; } catch (e) {}
    var spot = steps.filter(function (x) { return !x.center; }), pos = spot.indexOf(s);
    var body = s.items ? '<div class="tt-list">' + s.items.filter(function (it) { var e = document.querySelector(it.sel); return !(e && e.offsetParent === null); }).map(function (it) {
        var el = document.querySelector(it.sel), ic = el && el.querySelector('svg');
        return '<div class="tt-item"><span class="tt-ic">' + (ic ? ic.outerHTML : '') + '</span><div><b>' + it.name + '</b><span>' + it.text + '</span></div></div>';
      }).join('') + '</div>' : '<p>' + s.text + '</p>';
    bub.classList.toggle('wide', !!s.items);
    bub.innerHTML = (s.center ? '<span class="tt-emoji">' + s.emoji + '</span>' : '') +
      '<h3 id="ttT">' + s.title.replace('{name}', name.replace(/[<>&]/g, '')) + '</h3>' + body +
      '<div class="tt-btns">' + (s.last ? '' : '<button type="button" class="tt-skip" data-tt="skip">Skip tour</button>') +
      (idx > 0 && !s.last ? '<button type="button" class="tt-btn" data-tt="back">Back</button>' : '') +
      '<button type="button" class="tt-btn go" data-tt="next">' + (s.next || 'Next') + '</button></div>' +
      (s.center ? '' : '<div class="tt-dots">' + spot.map(function (x, k) { return '<i class="' + (k === pos ? 'on' : '') + '"></i>'; }).join('') + '</div>');
    root.classList.toggle('center', !!s.center);
    if (s.center) {
      bub.style.left = Math.round((innerWidth - Math.min(420, innerWidth - 32)) / 2) + 'px';
      bub.style.top = Math.round(innerHeight / 2 - bub.offsetHeight / 2) + 'px';
    } else {
      var r = rectOf(s); if (!r) { go(1); return; }
      hole.style.left = r.left + 'px'; hole.style.top = r.top + 'px'; hole.style.width = r.width + 'px'; hole.style.height = r.height + 'px';
      var bh = bub.offsetHeight, bw = bub.offsetWidth, side = r.left + r.width + 18 + bw <= innerWidth - 16 ? 'r' : r.left - 18 - bw >= 16 ? 'l' : innerHeight - (r.top + r.height) - 18 >= bh + 16 ? 'b' : 't';
      bub.classList.remove('s-r', 's-l', 's-b', 's-t'); bub.classList.add('s-' + side);
      if (side === 'r' || side === 'l') {
        var top = Math.max(16, Math.min(innerHeight - bh - 16, r.top + r.height / 2 - 34));
        bub.style.left = Math.round(side === 'r' ? r.left + r.width + 18 : r.left - 18 - bw) + 'px'; bub.style.top = Math.round(top) + 'px';
        bub.style.setProperty('--ay', Math.max(14, Math.min(bh - 30, r.top + r.height / 2 - top - 8)) + 'px');
      } else {
        var left = Math.max(16, Math.min(innerWidth - bw - 16, r.left + r.width / 2 - bw / 2));
        bub.style.left = Math.round(left) + 'px'; bub.style.top = Math.round(side === 'b' ? r.top + r.height + 18 : Math.max(16, r.top - 18 - bh)) + 'px';
        bub.style.setProperty('--ax', Math.max(20, Math.min(bw - 36, r.left + r.width / 2 - left - 8)) + 'px');
      }
    }
    var go1 = bub.querySelector('[data-tt="next"]'); if (go1) go1.focus({preventScroll: true});
    if (withSound) { if (s.last) fanfare(); else if (idx === 0) startSound(); else stepSound(pos); }
  }
  function go(d) { var n = idx + d; if (n < 0) return; if (n >= steps.length) { end(true); return; } idx = n; render(true); }
  function end(done) {
    if (!root) return;
    var hh = host(); if (hh) hh.classList.remove('pts-touring');
    document.removeEventListener('keydown', key, true); window.removeEventListener('resize', onResize);
    var r = root; root = null; r.style.transition = 'opacity .3s ease'; r.style.opacity = '0'; setTimeout(function () { r.remove(); }, 320);
    if (opts.onFinish) try { opts.onFinish(!!done); } catch (e) {}
  }
  function key(e) {
    if (!root) return;
    if (e.key === 'Escape') { e.preventDefault(); end(false); }
    else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !(e.target.closest && e.target.closest('[data-tt="skip"],[data-tt="back"]')))) { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  }
  var rt = null; function onResize() { clearTimeout(rt); rt = setTimeout(function () { if (root) render(false); }, 120); }
  function start(o) {
    o = o || {};
    if (root || (!o.steps && !available())) return false;
    if (!o.steps && window.matchMedia && matchMedia('(max-width: 820px)').matches) { if (o.onFinish) setTimeout(function () { try { o.onFinish(false); } catch (e) {} }, 0); return true; }
    opts = o; idx = 0; steps = (o.steps || STEPS).slice(); var hh = host(); if (hh && !o.steps) hh.classList.add('pts-touring');
    if (!document.getElementById('ptTourCss')) { var st = document.createElement('style'); st.id = 'ptTourCss'; st.textContent = CSS; document.head.appendChild(st); }
    root = document.createElement('div'); root.id = 'ptTour'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'ttT');
    root.innerHTML = '<div class="tt-shade"></div><div class="tt-hole"></div><div class="tt-bubble"></div>';
    document.body.appendChild(root);
    root.addEventListener('click', function (e) { var b = e.target.closest('[data-tt]'); if (!b) return; var a = b.dataset.tt; if (a === 'next') go(1); else if (a === 'back') go(-1); else end(false); });
    document.addEventListener('keydown', key, true); window.addEventListener('resize', onResize);
    render(true);
    return true;
  }
  window.ptSidebarTour = {start: start, available: available};
  // "🧭 Take the tour" under Help, on every page
  function addHelpItem() {
    var sub = document.getElementById('helpSubmenu'); if (!sub || sub.querySelector('[data-tour]')) return;
    var a = document.createElement('a'); a.href = '#'; a.setAttribute('data-tour', '1'); a.className = 'pts-subitem'; a.innerHTML = '<span class="pts-subic">' + (window.__ptsSubIcon || '') + '</span>Take the tour';
    a.addEventListener('click', function (e) { e.preventDefault(); var t = document.getElementById('helpMenuToggle'); if (t && t.getAttribute('aria-expanded') === 'true') t.click(); start({}); });
    sub.appendChild(a);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addHelpItem); else addHelpItem();
})();

/* ---------------------------------------------------------------------------
   Usernames: everyone has a unique @username, so people outside their organization can find
   and message them. Stored in usernames/{name} (who owns it) and profiles/{uid} (the only thing
   people outside your organization see: name, photo, job title and username).
   Anyone without a username is asked to pick one (once per visit; "Later" is allowed).
   window.ptUsername.open() opens the dialog (e.g. "Change" in Settings); .get() → the profile.
   --------------------------------------------------------------------------- */
(function () {
  var RE = /^[a-z0-9](?:[a-z0-9._]{1,22})[a-z0-9]$/;
  var profile = null, me = null, member = null, ready = [];
  function fb() { return window.firebase && firebase.apps && firebase.apps.length && firebase.auth && firebase.firestore ? firebase : null; }
  function clean(v) { return String(v || '').toLowerCase().replace(/^@+/, '').replace(/[^a-z0-9._]/g, ''); }
  function css() {
    if (document.getElementById('ptUnCss')) return;
    var st = document.createElement('style'); st.id = 'ptUnCss';
    st.textContent = '.ptun-ov{position:fixed;inset:0;z-index:9500;background:rgba(15,22,38,.45);display:flex;align-items:center;justify-content:center;padding:20px;font-family:Inter,system-ui,sans-serif;}' +
      '.ptun{width:100%;max-width:440px;background:var(--panel,#fff);color:var(--ink,#16202C);border-radius:20px;padding:26px;box-shadow:0 30px 80px -20px rgba(10,14,30,.5);}' +
      '.ptun h3{margin:0 0 6px;font:800 20px Sora,Inter,sans-serif;} .ptun p{margin:0 0 16px;font-size:14px;line-height:1.55;color:var(--slate,#5B6B7F);}' +
      '.ptun-in{display:flex;align-items:center;border:1.5px solid var(--border,#D8DEE8);border-radius:12px;padding:0 12px;background:var(--panel-alt,#F8FBFE);transition:border-color .15s;}' +
      '.ptun-in:focus-within{border-color:#3730B3;} .ptun-in span{font-weight:700;color:var(--slate-light,#8A97A8);font-size:16px;}' +
      '.ptun-in input{flex:1;border:none;background:none;outline:none;padding:12px 6px;font:600 16px Inter,sans-serif;color:var(--ink,#16202C);min-width:0;}' +
      '.ptun-st{min-height:20px;margin:8px 2px 0;font-size:13px;font-weight:600;} .ptun-st.ok{color:#1E9E74;} .ptun-st.bad{color:#C0392B;} .ptun-st.wait{color:var(--slate-light,#8A97A8);}' +
      '.ptun-sug{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 0;} .ptun-sug button{border:1px solid var(--border,#D8DEE8);background:var(--panel,#fff);border-radius:999px;padding:5px 11px;font:600 12.5px Inter,sans-serif;color:var(--ink,#16202C);cursor:pointer;}' +
      '.ptun-sug button:hover{border-color:#3730B3;color:#3730B3;}' +
      '.ptun-hint{margin:12px 2px 0;font-size:12px;color:var(--slate-light,#8A97A8);line-height:1.5;}' +
      '.ptun-btns{display:flex;justify-content:flex-end;gap:8px;margin-top:20px;}' +
      '.ptun-btns button{height:40px;padding:0 18px;border-radius:11px;font:700 14px Inter,sans-serif;cursor:pointer;border:1px solid var(--border,#D8DEE8);background:var(--panel,#fff);color:var(--ink,#16202C);}' +
      '.ptun-btns .go{background:#3730B3;border-color:#3730B3;color:#fff;} .ptun-btns .go:disabled{opacity:.45;cursor:default;}';
    document.head.appendChild(st);
  }
  function suggestions() {
    var n = clean(((member && member.name) || '').trim().replace(/\s+/g, '.')).replace(/\.{2,}/g, '.').replace(/^\.|\.$/g, '');
    var first = n.split('.')[0] || 'user', out = [];
    if (n.length >= 3) out.push(n.slice(0, 24));
    if (first.length >= 3 && first !== n) out.push(first);
    out.push((first + '.' + (Math.floor(Math.random() * 90) + 10)).slice(0, 24));
    return out.filter(function (v, i, a) { return RE.test(v) && a.indexOf(v) === i; }).slice(0, 3);
  }
  function open(opts) {
    opts = opts || {};
    var F = fb(); if (!F || !me || document.getElementById('ptUnOv')) return;
    css();
    var ov = document.createElement('div'); ov.className = 'ptun-ov'; ov.id = 'ptUnOv';
    var cur = profile && profile.username;
    ov.innerHTML = '<div class="ptun" role="dialog" aria-modal="true" aria-labelledby="ptUnT"><h3 id="ptUnT">' + (cur ? 'Change your username' : 'Choose your username') + '</h3>' +
      '<p>' + (opts.why || 'Your username lets people outside your organization find you and send you a message request.') + '</p>' +
      '<label class="ptun-in"><span>@</span><input id="ptUnIn" maxlength="24" autocomplete="off" spellcheck="false" placeholder="yourname" value="' + (cur || '') + '"></label>' +
      '<div class="ptun-st" id="ptUnSt" aria-live="polite"></div><div class="ptun-sug" id="ptUnSug"></div>' +
      '<div class="ptun-hint">3–24 characters: lowercase letters, numbers, dots and underscores.</div>' +
      '<div class="ptun-btns"><button type="button" data-x>' + (cur ? 'Cancel' : 'Later') + '</button><button type="button" class="go" id="ptUnGo" disabled>Save</button></div></div>';
    document.body.appendChild(ov);
    var inp = ov.querySelector('#ptUnIn'), st = ov.querySelector('#ptUnSt'), go = ov.querySelector('#ptUnGo'), t = null, okName = null;
    ov.querySelector('#ptUnSug').innerHTML = cur ? '' : suggestions().map(function (s) { return '<button type="button" data-s="' + s + '">@' + s + '</button>'; }).join('');
    function close() { ov.remove(); if (!cur) try { sessionStorage.setItem('ptUnLater', '1'); } catch (e) {} }
    function check() {
      var v = clean(inp.value); if (inp.value !== v) inp.value = v; okName = null; go.disabled = true; clearTimeout(t);
      if (!v) { st.className = 'ptun-st'; st.textContent = ''; return; }
      if (v === cur) { st.className = 'ptun-st ok'; st.textContent = 'That’s your current username.'; return; }
      if (!RE.test(v)) { st.className = 'ptun-st bad'; st.textContent = v.length < 3 ? 'At least 3 characters.' : 'Start and end with a letter or number.'; return; }
      st.className = 'ptun-st wait'; st.textContent = 'Checking…';
      t = setTimeout(function () {
        F.firestore().doc('usernames/' + v).get().then(function (d) {
          if (clean(inp.value) !== v) return;
          if (d.exists && d.data().uid !== me) { st.className = 'ptun-st bad'; st.textContent = '@' + v + ' is taken. Try another one.'; }
          else { st.className = 'ptun-st ok'; st.textContent = '@' + v + ' is available.'; okName = v; go.disabled = false; }
        }).catch(function () { st.className = 'ptun-st bad'; st.textContent = 'Couldn’t check right now. Try again.'; });
      }, 350);
    }
    inp.addEventListener('input', check);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !go.disabled) go.click(); if (e.key === 'Escape') close(); });
    ov.querySelector('#ptUnSug').addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (b) { inp.value = b.dataset.s; check(); inp.focus(); } });
    ov.querySelector('[data-x]').addEventListener('click', close);
    go.addEventListener('click', function () {
      var v = okName; if (!v) return; go.disabled = true; st.className = 'ptun-st wait'; st.textContent = 'Saving…';
      var db = F.firestore(), b = db.batch(), now = F.firestore.FieldValue.serverTimestamp();
      b.set(db.doc('usernames/' + v), {uid: me, createdAt: now});
      b.set(db.doc('profiles/' + me), Object.assign(baseProfile(), {username: v, updatedAt: now}), {merge: true});
      if (cur && cur !== v) b.delete(db.doc('usernames/' + cur));
      b.commit().then(function () {
        profile = Object.assign({}, profile || {}, {username: v}); ov.remove();
        document.dispatchEvent(new CustomEvent('pt-username', {detail: v}));
        if (opts.onDone) opts.onDone(v);
      }).catch(function () { st.className = 'ptun-st bad'; st.textContent = '@' + v + ' was just taken. Try another one.'; });
    });
    setTimeout(function () { inp.focus(); if (cur) inp.select(); else check(); }, 30);
  }
  function baseProfile() {
    var m = member || {}, name = (m.name || '').trim();
    return {uid: me, name: name, nameLower: name.toLowerCase(), photoURL: m.photoURL || '', headline: [m.role || m.title || '', m.company || ''].filter(Boolean).join(' · ').slice(0, 120)};
  }
  function blocked() { return !!document.querySelector('#ptTour, #ptHwIntro, .pt-hw-intro, .onboarding-overlay[style*="flex"], #onboardingOverlay[style*="flex"], .welcome-overlay.open'); }
  function start() {
    var F = fb(); if (!F) { setTimeout(start, 400); return; }
    F.auth().onAuthStateChanged(function (u) {
      if (!u) return; me = u.uid;
      var db = F.firestore();
      db.doc('userDirectory/' + me).get().then(function (d) {
        var ws = d.exists && d.data().workspaceId; if (!ws) return null;
        return db.doc('workspaces/' + ws + '/members/' + me).get();
      }).then(function (m) {
        member = m && m.exists ? m.data() : {};
        return db.doc('profiles/' + me).get();
      }).then(function (p) {
        profile = p.exists ? p.data() : null;
        var base = baseProfile(), stale = !profile || ['name', 'photoURL', 'headline'].some(function (k) { return (profile[k] || '') !== base[k]; });
        if (stale) db.doc('profiles/' + me).set(Object.assign(base, {updatedAt: F.firestore.FieldValue.serverTimestamp()}), {merge: true}).catch(function () {});
        profile = Object.assign({}, profile || {}, base);
        ready.splice(0).forEach(function (f) { f(profile); });
        var later = false; try { later = sessionStorage.getItem('ptUnLater') === '1'; } catch (e) {}
        if (!profile.username && !later) (function wait(n) { if (blocked() && n < 120) return setTimeout(function () { wait(n + 1); }, 2000); setTimeout(function () { if (!profile.username) open(); }, 1200); })(0);
      }).catch(function () {});
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.ptUsername = {open: open, get: function () { return profile; }, whenReady: function (f) { if (profile) f(profile); else ready.push(f); }};
})();

/* ---------------------------------------------------------------------------
   Message notifications on every page (except Team chat itself): when someone sends you a message
   while you're in the app, a card slides in at the top right for 5 seconds (with a ding if sounds
   are on). Clicking it opens that conversation in Team chat. Team chats, group chats, and chats
   with people outside your organization (a new request shows as "wants to message you").
   --------------------------------------------------------------------------- */
(function () {
  if (/(^|\/)chat(\.html)?$/.test(location.pathname)) return;
  var SHOW_MS = 5000, since = Date.now(), seen = {}, names = {}, me = null, ws = null;
  function fb() { return window.firebase && firebase.apps && firebase.apps.length && firebase.auth && firebase.firestore ? firebase : null; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); }
  function ms(t) { return t && typeof t.toMillis === 'function' ? t.toMillis() : 0; }
  function css() {
    if (document.getElementById('ptPingCss')) return;
    var st = document.createElement('style'); st.id = 'ptPingCss';
    st.textContent = '#ptPings{position:fixed;top:16px;right:16px;z-index:9400;display:flex;flex-direction:column;gap:10px;width:340px;max-width:calc(100vw - 32px);pointer-events:none;}' +
      '.ptping{pointer-events:auto;position:relative;display:flex;gap:11px;align-items:flex-start;padding:13px 38px 15px 13px;border-radius:16px;background:var(--panel,#fff);color:var(--ink,#16202C);' +
      'border:1px solid var(--border,#DCE6F2);box-shadow:0 18px 44px -14px rgba(16,24,40,.38);cursor:pointer;overflow:hidden;font-family:Inter,system-ui,sans-serif;animation:ptPingIn .32s cubic-bezier(.2,.9,.3,1.2);}' +
      '.ptping.out{animation:ptPingOut .28s ease-in forwards;}' +
      '@keyframes ptPingIn{from{opacity:0;transform:translateX(30px) scale(.97);}to{opacity:1;transform:none;}}' +
      '@keyframes ptPingOut{to{opacity:0;transform:translateX(30px);}}' +
      '.ptping:hover{border-color:#3730B3;}' +
      '.ptping .av{width:40px;height:40px;border-radius:50%;flex-shrink:0;display:flex;align-items:center;justify-content:center;font:800 14px Inter,sans-serif;color:#fff;background:linear-gradient(135deg,#3730B3,#7A4FB5);overflow:hidden;}' +
      '.ptping .av img{width:100%;height:100%;object-fit:cover;}' +
      '.ptping .tx{min-width:0;flex:1;} .ptping .who{font-weight:700;font-size:14px;line-height:1.3;} .ptping .where{font-weight:500;color:var(--slate,#5B6B7F);}' +
      '.ptping .msg{font-size:13.5px;line-height:1.45;color:var(--slate,#5B6B7F);margin-top:2px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word;}' +
      '.ptping .tag{display:inline-block;margin-top:6px;font-size:11px;font-weight:700;color:#3730B3;letter-spacing:.02em;}' +
      '.ptping .x{position:absolute;top:8px;right:8px;width:24px;height:24px;border:none;background:none;border-radius:7px;color:var(--slate-light,#8A97A8);cursor:pointer;font-size:13px;}' +
      '.ptping .x:hover{background:rgba(127,127,127,.12);color:var(--ink,#16202C);}' +
      '.ptping .bar{position:absolute;left:0;bottom:0;height:3px;width:100%;background:linear-gradient(90deg,#3730B3,#7A4FB5);transform-origin:left;animation:ptPingBar linear forwards;}' +
      '@keyframes ptPingBar{from{transform:scaleX(1);}to{transform:scaleX(0);}}' +
      '@media (prefers-reduced-motion: reduce){.ptping,.ptping.out{animation:none;}}';
    document.head.appendChild(st);
  }
  function ding() {
    try {
      if (localStorage.getItem('ptThemeSound') === 'off') return;
      var A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      var ac = ding.ac || (ding.ac = new A()); if (ac.state === 'suspended') ac.resume();
      var t = ac.currentTime + 0.02;
      [[880, 0], [1318.5, 0.11]].forEach(function (n) {
        var o = ac.createOscillator(), g = ac.createGain(); o.type = 'sine'; o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t + n[1]); g.gain.exponentialRampToValueAtTime(0.09, t + n[1] + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + n[1] + 0.45);
        o.connect(g); g.connect(ac.destination); o.start(t + n[1]); o.stop(t + n[1] + 0.5);
      });
    } catch (e) {}
  }
  function show(n) {
    css();
    var box = document.getElementById('ptPings'); if (!box) { box = document.createElement('div'); box.id = 'ptPings'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    while (box.children.length >= 3) box.firstChild.remove();
    var el = document.createElement('div'); el.className = 'ptping'; el.setAttribute('role', 'status');
    var ini = (n.name || '?').trim().split(/\s+/).map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
    el.innerHTML = '<div class="av">' + (n.photo ? '<img src="' + esc(n.photo) + '" alt="">' : esc(ini)) + '</div>' +
      '<div class="tx"><div class="who">' + esc(n.name || 'Someone') + (n.where ? ' <span class="where">in ' + esc(n.where) + '</span>' : '') + '</div>' +
      '<div class="msg">' + esc(n.text || '') + '</div><span class="tag">' + esc(n.tag || 'New message') + ' · Open in Team chat →</span></div>' +
      '<button type="button" class="x" aria-label="Close">✕</button><i class="bar" style="animation-duration:' + SHOW_MS + 'ms"></i>';
    box.appendChild(el);
    var gone = false, timer = setTimeout(close, SHOW_MS);
    function close() { if (gone) return; gone = true; clearTimeout(timer); el.classList.add('out'); setTimeout(function () { el.remove(); }, 300); }
    el.querySelector('.x').addEventListener('click', function (e) { e.stopPropagation(); close(); });
    el.addEventListener('click', function () { location.href = 'chat.html?' + n.link; });
    ding();
  }
  function fresh(key, lm, readAt) {
    if (!lm || lm.senderId === me) return false;
    var t = ms(lm.createdAt); if (!t || t <= since || (seen[key] || 0) >= t || ms(readAt) >= t) return false;
    seen[key] = t; return true;
  }
  function start() {
    var F = fb(); if (!F) { setTimeout(start, 500); return; }
    F.auth().onAuthStateChanged(function (u) {
      if (!u || me) return; me = u.uid;
      var db = F.firestore();
      db.doc('userDirectory/' + me).get().then(function (d) {
        ws = d.exists && d.data().workspaceId; if (!ws) return;
        db.collection('workspaces/' + ws + '/members').get().then(function (s) { s.docs.forEach(function (m) { names[m.id] = m.data(); }); }).catch(function () {});
        // team chats (one teammate)
        db.collection('workspaces/' + ws + '/directMessages').where('participants', 'array-contains', me).onSnapshot(function (s) {
          s.docs.forEach(function (doc) {
            var c = doc.data(), lm = c.lastMessage; if (!fresh('dm:' + doc.id, lm, c.lastReadAt && c.lastReadAt[me])) return;
            var p = names[lm.senderId] || {};
            show({name: p.name || p.email || 'A teammate', photo: p.photoURL, text: lm.text || '📷 Photo or video', link: 'dm=' + encodeURIComponent(lm.senderId)});
          });
        }, function () {});
        // group chats
        db.collection('workspaces/' + ws + '/groupChats').where('participants', 'array-contains', me).onSnapshot(function (s) {
          s.docs.forEach(function (doc) {
            if (doc.id === '_teamFeed') return;
            var g = doc.data(), lm = g.lastMessage; if (!fresh('g:' + doc.id, lm, g.lastReadAt && g.lastReadAt[me])) return;
            var p = names[lm.senderId] || {};
            show({name: lm.senderName || p.name || 'A teammate', photo: p.photoURL, where: g.name || 'a group', text: lm.text || '📷 Photo or video', link: 'group=' + encodeURIComponent(doc.id)});
          });
        }, function () {});
      }).catch(function () {});
      // chats with people outside your organization (and new message requests)
      db.collection('extChats').where('participants', 'array-contains', me).onSnapshot(function (s) {
        s.docs.forEach(function (doc) {
          var c = doc.data(), lm = c.lastMessage; if (c.status === 'declined') return;
          if (!fresh('x:' + doc.id, lm, c.lastReadAt && c.lastReadAt[me])) return;
          var request = c.status === 'pending' && c.requestedBy !== me;
          db.doc('profiles/' + lm.senderId).get().then(function (pd) {
            var p = pd.exists ? pd.data() : {};
            show({name: p.name || ('@' + (p.username || 'someone')), photo: p.photoURL, text: request ? 'Wants to message you: “' + (lm.text || '') + '”' : lm.text,
              tag: request ? 'Message request' : 'New message', link: 'ext=' + encodeURIComponent(doc.id)});
          }).catch(function () {});
        });
      }, function () {});
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.ptPing = {show: show};          // (for testing: ptPing.show({name:'Emma', text:'Hi!', link:''}))
})();

/* ---------------------------------------------------------------------------
   Christmas (November 15 – January 6): christmas.js, next to this file, adds snow, lights, an ornament,
   Santa's sleigh, the side panel in Christmas colours and a one-time surprise. Loaded on every tracker page.
   --------------------------------------------------------------------------- */
(function () {
  if (document.getElementById('ptChristmasJs')) return;
  var me = document.currentScript, base = (me && me.src) ? me.src.replace(/[^\/?#]*([?#].*)?$/, '') : '';
  // the version number makes every browser fetch the newest christmas.js (change it whenever christmas.js changes)
  var CHRISTMAS_VERSION = '2026-12-21-lux';
  var s = document.createElement('script'); s.id = 'ptChristmasJs'; s.src = base + 'christmas.js?v=' + CHRISTMAS_VERSION; s.dataset.place = 'app';
  (document.head || document.documentElement).appendChild(s);
})();

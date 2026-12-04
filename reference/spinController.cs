using UnityEngine;
using System.Collections.Generic;
using System.Collections;
using UnityEngine.UI;
using UnityEngine.SceneManagement;

public class spinController : MonoBehaviour {

	public float spinTime;
	public Color[] colorz;
	public Image[] pie;
	public Image panel;
	private int colourSelect;
	public GameObject HUDpanel;
	public Text changeText;
	public List<int> usedNumbers = new List<int> ();
	public bool notDone = true;
	private int currentPie = 0;
	public Color currentColor;
	public GameObject spinner;
	private bool colorSelected = false;
	private AudioManager audioMan;
	private bool isPlaying = true;
	private GameObject instance;
	private int currentRotation = 0;


	// Use this for initialization
	void Start () {
		Screen.sleepTimeout = SleepTimeout.NeverSleep;
		audioMan = FindObjectOfType <AudioManager> ();
		spinTime = 1f;
		StartCoroutine("StartGame");
	}


	// Update is called once per frame
	void Update () {
		spinner.transform.rotation = Quaternion.Slerp (spinner.transform.rotation, Quaternion.Euler (0, 0, currentRotation), Time.deltaTime * 10f);
		if (currentPie == 9) {
			Winner ();
		}
		if (Input.GetMouseButtonDown (0) && isPlaying) {
			if (!colorSelected) {
				currentColor = pie [currentPie].color;
				colorSelected = true;
			}
			if (currentColor == pie [currentPie].color) {
				audioMan.Play ("1");
				//spinner.transform.Rotate (0,0,40);
				currentRotation += 40;
				currentPie++;
				spinTime -= 0.082f;
				usedNumbers.Clear ();
			} else {
				GameOver ();
			}
		}
	}
	public void GameOver(){
		isPlaying = false;
		audioMan.Play ("2");
		StopCoroutine ("StartGame");
		changeText.text = "GAME OVER";
		HUDpanel.SetActive (true);
	}

	public void Winner(){
		if (!isPlaying)
			return;
		audioMan.Play ("3");
		isPlaying = false;
		StopCoroutine ("StartGame");
		changeText.text = "YOU WIN!";
		HUDpanel.SetActive (true);
	}
	public void resetGame(){
		SceneManager.LoadScene (0);
//		HUDpanel.SetActive (false);
//		isPlaying = true;
//		StartCoroutine ("StartGame");
//		spinner.transform.Rotate (Vector3.forward * 0);
//		usedNumbers.Clear ();
	}
	IEnumerator StartGame(){
//		while (notDone) {
//			if (usedNumbers.Count >= 8) {
//				Debug.Log ("We used all the numbers");
//				notDone = false;
//			}
//
//			int newNumber = Random.Range (0, 7);
//			while (usedNumbers.Contains (newNumber)) {
//				newNumber = Random.Range (0, 7);
//			}
//			Debug.Log (newNumber);
//			usedNumbers.Add (newNumber);
//			pie [0].color = colorz[newNumber];
//			yield return new WaitForSeconds(spinTime);
//		}

		if(usedNumbers.Count >= 4)
			usedNumbers.RemoveAt(0);
		colourSelect = Random.Range (0, colorz.Length);
		while (usedNumbers.Contains (colourSelect)) {
			colourSelect = Random.Range (0, colorz.Length);
		}
		if(currentPie < 9)
			usedNumbers.Add (colourSelect);
		//Debug.Log (colourSelect);
		pie [currentPie].color = colorz[colourSelect];
		panel.color = colorz[colourSelect];
		audioMan.Play ("0");
		yield return new WaitForSeconds(spinTime);
		StartCoroutine("StartGame");
	}
}

"""Compare the shipped field art and the parallax planes without a running game."""
import base64
import io

import numpy as np
from PIL import Image

from make_season_game_test import spring_data


def decoded(src):
    return Image.open(io.BytesIO(base64.b64decode(src.split(',')[1]))).convert('RGBA')


def main():
    game = spring_data()
    for season, scenes in {'spring': game['scenes'], **game['seasons']}.items():
        for scene in scenes:
            w = scene['width']
            still = decoded(scene['bg'])
            hills, trees, near = (decoded(scene['depth'][k]) for k in ('hills','grove','fixed'))
            h = near.height
            assert h == 58 and near.width == w
            assert hills.size == trees.size == (w+32, h)
            for far, mid in ((0,0),(-15,-12),(15,12),(-4,-10),(4,10)):
                layered = Image.new('RGBA', (w,h))
                for src, dx in ((hills,far),(trees,mid)):
                    layered.alpha_composite(src,(dx-16,0))
                layered.alpha_composite(near)
                front = np.array(near)
                mask = front[...,3] > 0
                assert np.array_equal(np.array(layered)[mask],front[mask])
                if not far:
                    a, b = np.array(layered), np.array(still)[:h]
                    assert np.array_equal(a[...,3],b[...,3]), (season,scene['id'],'alpha')
                    assert np.array_equal(a[a[...,3]>0],b[b[...,3]>0]), (season,scene['id'],'color')
                sky = decoded(scene['sky']).crop((0,0,w,h))
                sky.alpha_composite(layered)
                assert sky.getchannel('A').getextrema()==(255,255)
        print('PASS',season,'6 scenes, stationary pixels and camera limits')


if __name__ == '__main__':
    main()
